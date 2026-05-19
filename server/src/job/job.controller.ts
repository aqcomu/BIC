// server/src/job/job.controller.ts
import { Controller, Post, Body, Req, UseGuards, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JobService } from './job.service';
import { CreateJobDto } from './dto/create-job.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/jobs')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @UseGuards(JwtAuthGuard)
  @Post('submit')
  async submitJob(@Body() createJobDto: CreateJobDto, @Req() req: any) {
    // ✅ ต้องได้มาจาก JwtStrategy.validate() -> req.user.sub
    const userId = req.user?.sub;

    // ✅ กันพัง: ถ้า guard ยังไม่ attach req.user ให้แจ้งชัด ๆ
    if (!userId) {
      // ถ้าคุณยังใช้ guard แบบ dummy (return true) จะเข้ามาตรงนี้แน่นอน
      throw new UnauthorizedException('ไม่พบข้อมูลผู้ใช้จาก Token (req.user.sub) กรุณาตรวจ JwtAuthGuard/JwtStrategy');
    }

    // ✅ กัน payload เบื้องต้น (เลือกได้ว่าจะเข้มแค่ไหน)
    if (!createJobDto?.branchCode || !createJobDto?.inspectionRound || !createJobDto?.visitDate) {
      throw new BadRequestException('branchCode / inspectionRound / visitDate จำเป็นต้องมี');
    }

    return this.jobService.submitMerJob(createJobDto, Number(userId));
  }
}