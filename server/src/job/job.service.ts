import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobService {
  constructor(private prisma: PrismaService) {}

  async submitMerJob(payload: any, userId: number) {
    try {
      // 1) หา user จาก userId เพื่อเอา merCode ที่ถูกต้อง (schema ใช้ merCode ไม่ใช่ userId)
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new NotFoundException('ไม่พบผู้ใช้งาน');
      if (String(user.role || '').toLowerCase() !== 'mer') {
        throw new BadRequestException('บัญชีนี้ไม่ใช่ Mer');
      }
      if (!user.merCode) {
        throw new BadRequestException('บัญชี Mer ต้องมี merCode');
      }

      // 2) validate payload ที่จำเป็น
      const branchCode = String(payload.branchCode || '').trim();
      const inspectionRound = String(payload.inspectionRound || '').trim();
      const visitDateStr = String(payload.visitDate || '').trim();

      if (!branchCode || !inspectionRound || !visitDateStr) {
        throw new BadRequestException('branchCode / inspectionRound / visitDate จำเป็นต้องมี');
      }

      // 3) ตรวจว่ามี branch และ round จริง (เพราะ schema มี relation บังคับ)
      const [branch, round] = await Promise.all([
        this.prisma.branch.findUnique({ where: { code: branchCode } }),
        this.prisma.inspectionRound.findUnique({ where: { name: inspectionRound } }),
      ]);

      if (!branch) throw new BadRequestException('ไม่พบสาขานี้ในระบบ');
      if (!round) throw new BadRequestException('ไม่พบรอบตรวจนี้ในระบบ (ให้เพิ่มรอบตรวจก่อน)');

      // 4) สร้าง jobId แบบเดิม
      const dateStr = visitDateStr.replace(/-/g, '');
      const jobId = `${user.merCode}_${branchCode}_${dateStr}_${inspectionRound}`;

      // 5) กันซ้ำ
      const existingJob = await this.prisma.job.findUnique({ where: { id: jobId } });
      if (existingJob) throw new BadRequestException('สาขานี้บันทึกข้อมูลในรอบนี้ไปแล้วครับ');

      // 6) เตรียมสินค้า
      const products = Array.isArray(payload.products) ? payload.products : [];
      if (products.length === 0) throw new BadRequestException('ไม่มีรายการสินค้า');

      // 7) (optional) promos
      const bicPromos = Array.isArray(payload.bicPromos) ? payload.bicPromos : [];
      const compPromos = Array.isArray(payload.compPromos) ? payload.compPromos : [];

      // 8) create job + nested creates
      const newJob = await this.prisma.job.create({
        data: {
          id: jobId,
          visitDate: new Date(visitDateStr),
          inspectionRound: inspectionRound,
          status: 'รออัพรูป',
          shopRemark: payload.shopRemark ? String(payload.shopRemark) : null,

          // ✅ สำคัญ: ใช้ merCode จาก user ที่ login มา (ไม่ใช้ userId)
          merCode: user.merCode,
          branchCode: branchCode,

          products: {
            create: products.map((p: any) => ({
              productCode: String(p.code || p.productCode || '').trim(),
              stockStatus: String(p.stockStatus || '').trim(),
              stockNumber: Number(p.stockNumber) || 0,
              hook: p.hook === '' || p.hook === undefined ? null : Number(p.hook),
              order: p.order === '' || p.order === undefined ? null : Number(p.order),
              remark: p.remark ? String(p.remark) : null,
              reasonN: p.reasonN ? String(p.reasonN) : null,
            })),
          },

          // ✅ ถ้ามี BIC promo
          ...(bicPromos.length > 0
            ? {
                bicPromotions: {
                  create: bicPromos.map((p: any) => ({
                    productCode: String(p.code || p.productCode || '').trim(),
                    promoPrice: Number(p.promoPrice) || 0,
                    promoType: String(p.promoType || '').trim(),
                    hasSign: String(p.hasSign || '').trim(), // 'มีป้าย' / 'ไม่มีป้าย'
                    noSignReason: p.reason ? String(p.reason) : (p.noSignReason ? String(p.noSignReason) : null),
                    otherReason: p.otherReason ? String(p.otherReason) : null,
                  })),
                },
              }
            : {}),

          // ✅ ถ้ามี competitor promo
          ...(compPromos.length > 0
            ? {
                compPromotions: {
                  create: compPromos.map((p: any) => ({
                    competitorBrand: String(p.company || p.competitorBrand || '').trim(),
                    productName: String(p.product || p.productName || '').trim(),
                    promoType: String(p.type || p.promoType || '').trim(),
                    promoPrice: Number(p.price || p.promoPrice) || 0,
                    remark: p.remark ? String(p.remark) : null,
                  })),
                },
              }
            : {}),
        },
      });

      return {
        success: true,
        jobId: newJob.id,
        message: 'บันทึกข้อมูลสำเร็จ รออัปโหลดรูปภาพครับ',
      };
    } catch (error: any) {
      // โยน error ที่เป็น BadRequest/NotFound ออกไปตามเดิม
      if (error?.status) throw error;
      console.error(error);
      throw new InternalServerErrorException('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  }
}