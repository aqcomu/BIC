import { Controller, Post, UseInterceptors, UploadedFiles, Body, BadRequestException } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';

@Controller('api/jobs/photos')
export class JobPhotoController {
  constructor(private prisma: PrismaService) {}

  @Post('upload')
  @UseInterceptors(FilesInterceptor('photos', 20, { // รับรูปสูงสุด 20 รูปต่อครั้ง
    storage: diskStorage({
      destination: (req, file, cb) => {
        // สร้างโฟลเดอร์เก็บไฟล์ตาม Job ID (เช่น ./uploads/M01_B01_20260401_Q1/)
        const jobId = req.body.jobId;
        const uploadPath = `./uploads/jobs/${jobId}`;
        
        if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        // ตั้งชื่อไฟล์ใหม่ ป้องกันชื่อซ้ำ (เช่น 1621234567890-5432.jpg)
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
      }
    }),
    fileFilter: (req, file, cb) => {
      // อนุญาตเฉพาะรูปภาพ
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
        return cb(new BadRequestException('อนุญาตเฉพาะไฟล์รูปภาพเท่านั้น'), false);
      }
      cb(null, true);
    }
  }))
  async uploadPhotos(
    @UploadedFiles() files: any[],
    @Body() body: { jobId: string, uploadedBy: string }
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('ไม่พบไฟล์ที่ต้องการอัปโหลด');
    }

    const { jobId, uploadedBy } = body;

    // 1. บันทึกข้อมูลไฟล์ลงตาราง JobPhoto
    const photoRecords = files.map(file => ({
      jobId,
      fileUrl: `/uploads/jobs/${jobId}/${file.filename}`, // URL สำหรับให้เว็บเรียกไปแสดงผล
      fileId: file.filename,
      uploadedBy,
      status: 'Uploaded'
    }));

    await this.prisma.jobPhoto.createMany({
      data: photoRecords
    });

    // 2. อัปเดตสถานะงานในตาราง Job เป็น 'รอตรวจ' และบวกจำนวนรูป
    const job = await this.prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'รอตรวจ',
        photoCount: { increment: files.length },
        folderUrl: `/uploads/jobs/${jobId}` // URL ของโฟลเดอร์จำลอง
      }
    });

    return {
      success: true,
      message: `อัปโหลดรูปภาพสำเร็จ ${files.length} รูป`,
      jobStatus: job.status
    };
  }
}