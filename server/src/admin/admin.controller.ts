import { Controller, Get, Param, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminService } from './admin.service';

@Controller('api/admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  // ✅ Job Detail
  @UseGuards(JwtAuthGuard)
  @Get('job/:jobId')
  async getJob(@Param('jobId') jobId: string) {
    return this.adminService.getJobDetail(jobId);
  }

  // ✅ Approve / Reject
  @UseGuards(JwtAuthGuard)
  @Post('review')
  async review(@Body() body: any) {
    return this.adminService.reviewJob(body);
  }
}
