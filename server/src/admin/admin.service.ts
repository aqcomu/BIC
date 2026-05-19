import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ✅ ดึงรายละเอียดงาน
  async getJobDetail(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: {
        // ✅ relation ใน schema คุณคือ mer (ไม่ใช่ user)
        mer: true,

        // ✅ ของเดิมถูกแล้ว
        products: true,
        photos: true,

        // ถ้าจะใช้ข้อมูลสาขาด้วย (optional)
        branch: true,

        // ถ้าจะใช้ข้อมูลรอบตรวจด้วย (optional)
        round: true,
      },
    });

    if (!job) {
      throw new NotFoundException('ไม่พบข้อมูลงานนี้');
    }

    return {
      jobInfo: {
        jobId: job.id,
        date: job.visitDate,
        round: job.inspectionRound,

        // ✅ เปลี่ยนจาก job.user -> job.mer
        merName: job.mer?.name || '',

        // ถ้าคุณอยากโชว์แบบ "code - name"
        branch: job.branch ? `${job.branch.code} - ${job.branch.name}` : job.branchCode,

        status: job.status,
        photoCount: job.photoCount,

        // เพิ่มให้ครบถ้าต้องใช้หน้า ReviewJob
        shopRemark: job.shopRemark || '',
        adminName: job.adminName || '',
        editCount: job.editCount || 0,
        note: job.note || '',
        folderUrl: job.folderUrl || '',
      },

      // ✅ ส่งกลับเหมือนเดิม
      products: job.products,
      photos: job.photos,
    };
  }

  // ✅ Approve / Reject
  async reviewJob(payload: any) {
    const { jobId, status, note, editCount, adminName } = payload;

    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundException('ไม่พบ Job ID นี้');
    }

    await this.prisma.job.update({
      where: { id: jobId },
      data: {
        status: status,                 // "อนุมัติแล้ว" หรือ "ส่งกลับเมอร์"
        note: note || '',
        editCount: Number(editCount) || 0,
        adminName: adminName || job.adminName || null,
      },
    });

    return {
      success: true,
      message: 'บันทึกการตรวจงานเรียบร้อย',
    };
  }
}