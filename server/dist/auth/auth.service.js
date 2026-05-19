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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
let AuthService = class AuthService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    isBcryptHash(v) {
        return typeof v === 'string' && /^\$2[aby]\$/.test(v);
    }
    async login(username, password, requestedRole) {
        const user = await this.prisma.user.findFirst({
            where: { username: String(username || '').trim() },
        });
        if (!user)
            throw new common_1.UnauthorizedException('Username หรือ Password ไม่ถูกต้องครับ');
        const dbPass = String(user.password || '');
        const ok = this.isBcryptHash(dbPass) ? await bcrypt.compare(password, dbPass) : dbPass === password;
        if (!ok)
            throw new common_1.UnauthorizedException('Username หรือ Password ไม่ถูกต้องครับ');
        if (String(user.status || '').toLowerCase() !== 'active') {
            throw new common_1.UnauthorizedException('บัญชีนี้ถูกระงับการใช้งานครับ');
        }
        const dbRole = String(user.role || '').toLowerCase().trim();
        const reqRole = String(requestedRole || '').toLowerCase().trim();
        if (reqRole === 'admin') {
            if (!dbRole.includes('admin') && !dbRole.includes('head')) {
                throw new common_1.UnauthorizedException('ไม่มีสิทธิ์เข้าโหมด Admin/Head Admin');
            }
        }
        else if (reqRole === 'mer') {
            if (!dbRole.includes('mer'))
                throw new common_1.UnauthorizedException('ไม่ใช่ Mer');
        }
        else if (reqRole === 'customer') {
            if (!dbRole.includes('customer'))
                throw new common_1.UnauthorizedException('ไม่มีสิทธิ์ Customer');
        }
        else {
            throw new common_1.UnauthorizedException('Role ไม่ถูกต้อง');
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map