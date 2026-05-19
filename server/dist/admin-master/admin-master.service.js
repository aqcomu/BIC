"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminMasterService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = require("bcrypt");
let AdminMasterService = class AdminMasterService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async listRounds() {
        return this.prisma.inspectionRound.findMany({
            orderBy: [{ startDate: 'desc' }, { id: 'desc' }],
        });
    }
    async createRound(body) {
        const data = {
            month: String(body.month || '').trim(),
            name: String(body.name || '').trim(),
            nameEn: body.nameEn ? String(body.nameEn).trim() : null,
            startDate: body.startDate ? new Date(body.startDate) : null,
            endDate: body.endDate ? new Date(body.endDate) : null,
        };
        if (!data.month || !data.name)
            throw new common_1.BadRequestException('month และ name จำเป็นต้องมี');
        try {
            return await this.prisma.inspectionRound.create({ data });
        }
        catch (e) {
            throw new common_1.BadRequestException('สร้างรอบตรวจไม่สำเร็จ (อาจซ้ำ name)');
        }
    }
    async updateRound(id, body) {
        const exists = await this.prisma.inspectionRound.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('ไม่พบรอบตรวจ');
        const data = {};
        if (body.month !== undefined)
            data.month = String(body.month || '').trim();
        if (body.name !== undefined)
            data.name = String(body.name || '').trim();
        if (body.nameEn !== undefined)
            data.nameEn = body.nameEn ? String(body.nameEn).trim() : null;
        if (body.startDate !== undefined)
            data.startDate = body.startDate ? new Date(body.startDate) : null;
        if (body.endDate !== undefined)
            data.endDate = body.endDate ? new Date(body.endDate) : null;
        try {
            return await this.prisma.inspectionRound.update({ where: { id }, data });
        }
        catch (e) {
            throw new common_1.BadRequestException('แก้ไขรอบตรวจไม่สำเร็จ (อาจซ้ำ name)');
        }
    }
    async deleteRound(id) {
        try {
            return await this.prisma.inspectionRound.delete({ where: { id } });
        }
        catch {
            throw new common_1.BadRequestException('ลบรอบตรวจไม่สำเร็จ (อาจมี Job อ้างอิงอยู่)');
        }
    }
    async listBranches(q) {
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
    async createBranch(body) {
        const data = {
            code: String(body.code || '').trim(),
            name: String(body.name || '').trim(),
            merCode: String(body.merCode || '').trim(),
        };
        if (!data.code || !data.name || !data.merCode)
            throw new common_1.BadRequestException('code, name, merCode จำเป็นต้องมี');
        const mer = await this.prisma.user.findFirst({ where: { merCode: data.merCode } });
        if (!mer)
            throw new common_1.BadRequestException('ไม่พบ merCode นี้ในระบบ (ต้องสร้าง Mer ก่อน)');
        try {
            return await this.prisma.branch.create({ data });
        }
        catch {
            throw new common_1.BadRequestException('สร้างสาขาไม่สำเร็จ (อาจซ้ำ code)');
        }
    }
    async updateBranch(code, body) {
        const exists = await this.prisma.branch.findUnique({ where: { code } });
        if (!exists)
            throw new common_1.NotFoundException('ไม่พบสาขา');
        const data = {};
        if (body.name !== undefined)
            data.name = String(body.name || '').trim();
        if (body.merCode !== undefined) {
            const merCode = String(body.merCode || '').trim();
            if (!merCode)
                throw new common_1.BadRequestException('merCode ห้ามว่าง');
            const mer = await this.prisma.user.findFirst({ where: { merCode } });
            if (!mer)
                throw new common_1.BadRequestException('ไม่พบ merCode นี้ในระบบ');
            data.merCode = merCode;
        }
        return this.prisma.branch.update({ where: { code }, data });
    }
    async deleteBranch(code) {
        try {
            return await this.prisma.branch.delete({ where: { code } });
        }
        catch {
            throw new common_1.BadRequestException('ลบสาขาไม่สำเร็จ (อาจมี Job อ้างอิงอยู่)');
        }
    }
    async listUsers(role) {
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
    async createUser(body) {
        const username = String(body.username || '').trim();
        const password = String(body.password || '').trim();
        const name = String(body.name || '').trim();
        const role = String(body.role || '').trim();
        const merCode = body.merCode ? String(body.merCode).trim() : null;
        if (!username || !password || !name || !role) {
            throw new common_1.BadRequestException('username/password/name/role จำเป็นต้องมี');
        }
        if (role === 'mer' && !merCode)
            throw new common_1.BadRequestException('role=mer ต้องระบุ merCode');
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
        }
        catch {
            throw new common_1.BadRequestException('สร้างผู้ใช้ไม่สำเร็จ (อาจซ้ำ username หรือ merCode)');
        }
    }
    async updateUser(id, body) {
        const exists = await this.prisma.user.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('ไม่พบผู้ใช้');
        const data = {};
        if (body.name !== undefined)
            data.name = String(body.name || '').trim();
        if (body.role !== undefined)
            data.role = String(body.role || '').trim();
        if (body.status !== undefined)
            data.status = String(body.status || '').trim();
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
        }
        catch {
            throw new common_1.BadRequestException('แก้ไขผู้ใช้ไม่สำเร็จ (อาจซ้ำ merCode)');
        }
    }
    async deleteUser(id) {
        try {
            return await this.prisma.user.delete({ where: { id } });
        }
        catch {
            throw new common_1.BadRequestException('ลบผู้ใช้ไม่สำเร็จ (อาจมีข้อมูลอ้างอิงอยู่)');
        }
    }
};
exports.AdminMasterService = AdminMasterService;
exports.AdminMasterService = AdminMasterService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminMasterService);
//# sourceMappingURL=admin-master.service.js.map