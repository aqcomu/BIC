import { Controller, Get, Post, Body } from '@nestjs/common';
import { AdminMasterService } from './admin-master.service';

@Controller('api/admin/master')
export class AdminMasterController {
  constructor(private readonly service: AdminMasterService) {}

  // ✅ test route
  @Get()
  test() {
    return { message: 'Admin Master OK ✅' };
  }

  // ✅ example create user
  @Post('user')
  createUser(@Body() body: any) {
    return this.service.createUser(body);
  }
}