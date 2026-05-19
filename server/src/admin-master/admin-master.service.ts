import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminMasterService {
  constructor(private prisma: PrismaService) {}

  // ===== ROUNDS =====
  async listRounds() {
    return this.prisma.inspectionRound.findMany({
      orderBy: [{ startDate: 'desc' }, { id: 'desc' }],
    });
  }

  async createRound(body: any) {
    const data = {
      month: String(body.month || '').trim(),
      name: String(body.name || '').trim(),
      nameEn: body.nameEn ? String(body.nameEn).trim() : null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
    };
    if (!data.month || !data.name) throw new BadRequestException('month และ name จำเป็นต้องมี');

    try {
      return await this.prisma.inspectionRound.create({ data });
    } catch (e: any) {
      throw new BadRequestException('สร้างรอบตรวจไม่สำเร็จ (อาจซ้ำ name)');
    }
  }

  async updateRound(id: number, body: any) {
    const exists = await this.prisma.inspectionRound.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('ไม่พบรอบตรวจ');

    const data: any = {};
    if (body.month !== undefined) data.month = String(body.month || '').trim();
    if (body.name !== undefined) data.name = String(body.name || '').trim();
    if (body.nameEn !== undefined) data.nameEn = body.nameEn ? String(body.nameEn).trim() : null;
    if (body.startDate !== undefined) data.startDate = body.startDate ? new Date(body.startDate) : null;
    if (body.endDate !== undefined) data.endDate = body.endDate ? new Date(body.endDate) : null;

    try {
      return await this.prisma.inspectionRound.update({ where: { id }, data });
    } catch (e: any) {
      throw new BadRequestException('แก้ไขรอบตรวจไม่สำเร็จ (อาจซ้ำ name)');
    }
  }

  async deleteRound(id: number) {
    try {
      return await this.prisma.inspectionRound.delete({ where: { id } });
    } catch {
      throw new BadRequestException('ลบรอบตรวจไม่สำเร็จ (อาจมี Job อ้างอิงอยู่)');
    }
  }

  // ===== BRANCHES =====
  async listBranches(q?: string) {
    const keyword = String(q || '').trim();
    const where = keyword
      ? {
          OR: [
            { code: { contains: keyword } },
            { name: { contains: keyword } },
            { merCode: { contains: keyword } },
          ],
        }
      : undefined;

    return this.prisma.branch.findMany({
      where,
      orderBy: [{ code: 'asc' }],
      include: { mer: true },
    });
  }

  async createBranch(body: any) {
    const data = {
      code: String(body.code || '').trim(),
      name: String(body.name || '').trim(),
      merCode: String(body.merCode || '').trim(),
    };
    if (!data.code || !data.name || !data.merCode) throw new BadRequestException('code, name, merCode จำเป็นต้องมี');

    // merCode ต้องมีใน User (Mer)
    const mer = await this.prisma.user.findFirst({ where: { merCode: data.merCode } });
    if (!mer) throw new BadRequestException('ไม่พบ merCode นี้ในระบบ (ต้องสร้าง Mer ก่อน)');

    try {
      return await this.prisma.branch.create({ data });
    } catch {
      throw new BadRequestException('สร้างสาขาไม่สำเร็จ (อาจซ้ำ code)');
    }
  }

  async updateBranch(code: string, body: any) {
    const exists = await this.prisma.branch.findUnique({ where: { code } });
    if (!exists) throw new NotFoundException('ไม่พบสาขา');

    const data: any = {};
    if (body.name !== undefined) data.name = String(body.name || '').trim();
    if (body.merCode !== undefined) {
      const merCode = String(body.merCode || '').trim();
      if (!merCode) throw new BadRequestException('merCode ห้ามว่าง');
      const mer = await this.prisma.user.findFirst({ where: { merCode } });
      if (!mer) throw new BadRequestException('ไม่พบ merCode นี้ในระบบ');
      data.merCode = merCode;
    }

    return this.prisma.branch.update({ where: { code }, data });
  }

  async deleteBranch(code: string) {
    try {
      return await this.prisma.branch.delete({ where: { code } });
    } catch {
      throw new BadRequestException('ลบสาขาไม่สำเร็จ (อาจมี Job อ้างอิงอยู่)');
    }
  }

  // ===== USERS =====
  async listUsers(role?: string) {
    const r = String(role || '').trim();
    return this.prisma.user.findMany({
      where: r ? { role: r } : undefined,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        merCode: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async listMers() {
    return this.prisma.user.findMany({
      where: { role: 'mer' },
      select: { merCode: true, name: true, username: true },
      orderBy: [{ merCode: 'asc' }],
    });
  }

  async createUser(body: any) {
    const username = String(body.username || '').trim();
    const password = String(body.password || '').trim();
    const name = String(body.name || '').trim();
    const role = String(body.role || '').trim(); // mer/admin/head_admin/customer
    const merCode = body.merCode ? String(body.merCode).trim() : null;

    if (!username || !password || !name || !role) {
      throw new BadRequestException('username/password/name/role จำเป็นต้องมี');
    }

    // role=mer ต้องมี merCode
    if (role === 'mer' && !merCode) throw new BadRequestException('role=mer ต้องระบุ merCode');

    const hashed = await bcrypt.hash(password, 10);

    try {
      return await this.prisma.user.create({
        data: {
          username,
          password: hashed,
          name,
          role,
          merCode: role === 'mer' ? merCode : null,
          status: 'active',
        },
        select: { id: true, username: true, name: true, role: true, merCode: true, status: true },
      });
    } catch {
      throw new BadRequestException('สร้างผู้ใช้ไม่สำเร็จ (อาจซ้ำ username หรือ merCode)');
    }
  }

  async updateUser(id: number, body: any) {
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('ไม่พบผู้ใช้');

    const data: any = {};
    if (body.name !== undefined) data.name = String(body.name || '').trim();
    if (body.role !== undefined) data.role = String(body.role || '').trim();
    if (body.status !== undefined) data.status = String(body.status || '').trim();

    if (body.merCode !== undefined) {
      const merCode = body.merCode ? String(body.merCode).trim() : null;
      data.merCode = merCode;
    }

    if (body.password) {
      data.password = await bcrypt.hash(String(body.password).trim(), 10);
    }

    try {
      return await this.prisma.user.update({
        where: { id },
        data,
        select: { id: true, username: true, name: true, role: true, merCode: true, status: true },
      });
    } catch {
      throw new BadRequestException('แก้ไขผู้ใช้ไม่สำเร็จ (อาจซ้ำ merCode)');
    }
  }

  async deleteUser(id: number) {
    try {
      return await this.prisma.user.delete({ where: { id } });
    } catch {
      throw new BadRequestException('ลบผู้ใช้ไม่สำเร็จ (อาจมีข้อมูลอ้างอิงอยู่)');
    }
  }
}