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
exports.JobService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let JobService = class JobService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async submitMerJob(payload, userId) {
        try {
            const user = await this.prisma.user.findUnique({ where: { id: userId } });
            if (!user)
                throw new common_1.NotFoundException('ไม่พบผู้ใช้งาน');
            if (String(user.role || '').toLowerCase() !== 'mer') {
                throw new common_1.BadRequestException('บัญชีนี้ไม่ใช่ Mer');
            }
            if (!user.merCode) {
                throw new common_1.BadRequestException('บัญชี Mer ต้องมี merCode');
            }
            const branchCode = String(payload.branchCode || '').trim();
            const inspectionRound = String(payload.inspectionRound || '').trim();
            const visitDateStr = String(payload.visitDate || '').trim();
            if (!branchCode || !inspectionRound || !visitDateStr) {
                throw new common_1.BadRequestException('branchCode / inspectionRound / visitDate จำเป็นต้องมี');
            }
            const [branch, round] = await Promise.all([
                this.prisma.branch.findUnique({ where: { code: branchCode } }),
                this.prisma.inspectionRound.findUnique({ where: { name: inspectionRound } }),
            ]);
            if (!branch)
                throw new common_1.BadRequestException('ไม่พบสาขานี้ในระบบ');
            if (!round)
                throw new common_1.BadRequestException('ไม่พบรอบตรวจนี้ในระบบ (ให้เพิ่มรอบตรวจก่อน)');
            const dateStr = visitDateStr.replace(/-/g, '');
            const jobId = `${user.merCode}_${branchCode}_${dateStr}_${inspectionRound}`;
            const existingJob = await this.prisma.job.findUnique({ where: { id: jobId } });
            if (existingJob)
                throw new common_1.BadRequestException('สาขานี้บันทึกข้อมูลในรอบนี้ไปแล้วครับ');
            const products = Array.isArray(payload.products) ? payload.products : [];
            if (products.length === 0)
                throw new common_1.BadRequestException('ไม่มีรายการสินค้า');
            const bicPromos = Array.isArray(payload.bicPromos) ? payload.bicPromos : [];
            const compPromos = Array.isArray(payload.compPromos) ? payload.compPromos : [];
            const newJob = await this.prisma.job.create({
                data: {
                    id: jobId,
                    visitDate: new Date(visitDateStr),
                    inspectionRound: inspectionRound,
                    status: 'รออัพรูป',
                    shopRemark: payload.shopRemark ? String(payload.shopRemark) : null,
                    merCode: user.merCode,
                    branchCode: branchCode,
                    products: {
                        create: products.map((p) => ({
                            productCode: String(p.code || p.productCode || '').trim(),
                            stockStatus: String(p.stockStatus || '').trim(),
                            stockNumber: Number(p.stockNumber) || 0,
                            hook: p.hook === '' || p.hook === undefined ? null : Number(p.hook),
                            order: p.order === '' || p.order === undefined ? null : Number(p.order),
                            remark: p.remark ? String(p.remark) : null,
                            reasonN: p.reasonN ? String(p.reasonN) : null,
                        })),
                    },
                    ...(bicPromos.length > 0
                        ? {
                            bicPromotions: {
                                create: bicPromos.map((p) => ({
                                    productCode: String(p.code || p.productCode || '').trim(),
                                    promoPrice: Number(p.promoPrice) || 0,
                                    promoType: String(p.promoType || '').trim(),
                                    hasSign: String(p.hasSign || '').trim(),
                                    noSignReason: p.reason ? String(p.reason) : (p.noSignReason ? String(p.noSignReason) : null),
                                    otherReason: p.otherReason ? String(p.otherReason) : null,
                                })),
                            },
                        }
                        : {}),
                    ...(compPromos.length > 0
                        ? {
                            compPromotions: {
                                create: compPromos.map((p) => ({
                                    competitorBrand: String(p.company || p.competitorBrand || '').trim(),
                                    productName: String(p.product || p.productName || '').trim(),
                                    promoType: String(p.type || p.promoType || '').trim(),
                                    promoPrice: Number(p.price || p.promoPrice) || 0,
                                    remark: p.remark ? String(p.remark) : null,
                                })),
                            },
                        }
                        : {}),
                },
            });
            return {
                success: true,
                jobId: newJob.id,
                message: 'บันทึกข้อมูลสำเร็จ รออัปโหลดรูปภาพครับ',
            };
        }
        catch (error) {
            if (error?.status)
                throw error;
            console.error(error);
            throw new common_1.InternalServerErrorException('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
        }
    }
};
exports.JobService = JobService;
exports.JobService = JobService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JobService);
//# sourceMappingURL=job.service.js.map