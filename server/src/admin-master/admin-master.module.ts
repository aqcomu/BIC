import { Module } from '@nestjs/common';
import { AdminMasterController } from './admin-master.controller';
import { AdminMasterService } from './admin-master.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [AdminMasterController],
  providers: [AdminMasterService, PrismaService],
})
export class AdminMasterModule {}