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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getJobDetail(jobId) {
        const job = await this.prisma.job.findUnique({
            where: { id: jobId },
            include: {
                mer: true,
                products: true,
                photos: true,
                branch: true,
                round: true,
            },
        });
        if (!job) {
            throw new common_1.NotFoundException('ไม่พบข้อมูลงานนี้');
        }
        return {
            jobInfo: {
                jobId: job.id,
                date: job.visitDate,
                round: job.inspectionRound,
                merName: job.mer?.name || '',
                branch: job.branch ? `${job.branch.code} - ${job.branch.name}` : job.branchCode,
                status: job.status,
                photoCount: job.photoCount,
                shopRemark: job.shopRemark || '',
                adminName: job.adminName || '',
                editCount: job.editCount || 0,
                note: job.note || '',
                folderUrl: job.folderUrl || '',
            },
            products: job.products,
            photos: job.photos,
        };
    }
    async reviewJob(payload) {
        const { jobId, status, note, editCount, adminName } = payload;
        const job = await this.prisma.job.findUnique({
            where: { id: jobId },
        });
        if (!job) {
            throw new common_1.NotFoundException('ไม่พบ Job ID นี้');
        }
        await this.prisma.job.update({
            where: { id: jobId },
            data: {
                status: status,
                note: note || '',
                editCount: Number(editCount) || 0,
                adminName: adminName || job.adminName || null,
            },
        });
        return {
            success: true,
            message: 'บันทึกการตรวจงานเรียบร้อย',
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map