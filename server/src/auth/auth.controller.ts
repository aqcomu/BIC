import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any) {
    console.log('[LOGIN BODY]', body);

    const password = body.password ?? body.pass ?? '';
    const result = await this.authService.login(body.username, password, body.role);

    console.log('[LOGIN RESULT]', result);
    return result;
  }
}