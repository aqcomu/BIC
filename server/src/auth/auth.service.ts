import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  private isBcryptHash(v: string) {
    return typeof v === 'string' && /^\$2[aby]\$/.test(v);
  }

  async login(username: string, password: string, requestedRole: string) {
    const user = await this.prisma.user.findFirst({
      where: { username: String(username || '').trim() },
    });

    if (!user) throw new UnauthorizedException('Username หรือ Password ไม่ถูกต้องครับ');

    const dbPass = String(user.password || '');
    const ok = this.isBcryptHash(dbPass) ? await bcrypt.compare(password, dbPass) : dbPass === password;
    if (!ok) throw new UnauthorizedException('Username หรือ Password ไม่ถูกต้องครับ');

    if (String(user.status || '').toLowerCase() !== 'active') {
      throw new UnauthorizedException('บัญชีนี้ถูกระงับการใช้งานครับ');
    }

    const dbRole = String(user.role || '').toLowerCase().trim();
    const reqRole = String(requestedRole || '').toLowerCase().trim();

    // รองรับ role ใน schema: 'mer', 'admin', 'head_admin', 'customer'
    if (reqRole === 'admin') {
      if (!dbRole.includes('admin') && !dbRole.includes('head')) {
        throw new UnauthorizedException('ไม่มีสิทธิ์เข้าโหมด Admin/Head Admin');
      }
    } else if (reqRole === 'mer') {
      if (!dbRole.includes('mer')) throw new UnauthorizedException('ไม่ใช่ Mer');
    } else if (reqRole === 'customer') {
      if (!dbRole.includes('customer')) throw new UnauthorizedException('ไม่มีสิทธิ์ Customer');
    } else {
      throw new UnauthorizedException('Role ไม่ถูกต้อง');
    }

    const payload = { sub: user.id, username: user.username, role: user.role, merCode: user.merCode || null };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      success: true,
      access_token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        merCode: user.merCode,
      },
    };
  }
}
