import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MasterService {
  constructor(private prisma: PrismaService) {}

  async getFormData(merCode: string) {
    try {
      // ✅ ดึงสาขาของ MER คนนี้
      const branches = await this.prisma.branch.findMany({
        where: { merCode },
        orderBy: { code: 'asc' }
      });

      // ✅ ดึงสินค้า
      const products = await this.prisma.product.findMany({
        orderBy: { code: 'asc' }
      });

      // ✅ ดึง reason N
      const reasons = await this.prisma.masterReasonN.findMany({
        orderBy: { id: 'asc' }
      });

      // ✅ ดึง remark
      const remarks = await this.prisma.masterRemark.findMany({
        orderBy: { id: 'asc' }
      });

      // ✅ ดึงรอบตรวจจาก DB จริง
      const rounds = await this.prisma.inspectionRound.findMany({
        orderBy: { startDate: 'desc' }
      });

      // ✅ format รอบให้ frontend ใช้ง่าย
      const formattedRounds = rounds.map(r => ({
        roundName: r.name,
        fullText: `${r.name} (${r.month})`
      }));

      return {
        branches,
        products,
        reasons,
        remarks,
        rounds: formattedRounds
      };

    } catch (error) {
      console.error('Error fetching master data:', error);
      throw error;
    }
  }
}