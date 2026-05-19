import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PrismaService } from './prisma/prisma.service';

import { AdminModule } from './admin/admin.module';
import { AdminMasterModule } from './admin-master/admin-master.module';

import { JobController } from './job/job.controller';
import { JobService } from './job/job.service';
import { JobPhotoController } from './job/job-photo.controller';

import { MasterController } from './master/master.controller';
import { MasterService } from './master/master.service';

@Module({
  imports: [
    AuthModule,
    AdminModule,
    AdminMasterModule, // ✅ นำเข้า Module ที่ถูกต้อง
  ],
  controllers: [
    JobController,
    JobPhotoController,
    MasterController,
  ],
  providers: [
    PrismaService,
    JobService,
    MasterService,
  ],
})
export class AppModule {}