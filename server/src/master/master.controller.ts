import { Controller, Get, Query } from '@nestjs/common';
import { MasterService } from './master.service';

@Controller('api/master')
export class MasterController {
  constructor(private readonly masterService: MasterService) {}

  @Get('form-data')
  async getFormData(@Query('merCode') merCode: string) {
    return this.masterService.getFormData(merCode);
  }
}