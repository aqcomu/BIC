import { Injectable } from '@nestjs/common';

// ✅ ชั่วคราวให้ผ่านทุก request (เอา login ให้ผ่านก่อน)
@Injectable()
export class JwtAuthGuard {
  canActivate() {
    return true;
  }
}
