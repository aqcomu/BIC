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
exports.MasterService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MasterService = class MasterService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getFormData(merCode) {
        try {
            const branches = await this.prisma.branch.findMany({
                where: { merCode },
                orderBy: { code: 'asc' }
            });
            const products = await this.prisma.product.findMany({
                orderBy: { code: 'asc' }
            });
            const reasons = await this.prisma.masterReasonN.findMany({
                orderBy: { id: 'asc' }
            });
            const remarks = await this.prisma.masterRemark.findMany({
                orderBy: { id: 'asc' }
            });
            const rounds = await this.prisma.inspectionRound.findMany({
                orderBy: { startDate: 'desc' }
            });
            const formattedRounds = rounds.map(r => ({
                roundName: r.name,
                fullText: `${r.name} (${r.month})`
            }));
            return {
                branches,
                products,
                reasons,
                remarks,
                rounds: formattedRounds
            };
        }
        catch (error) {
            console.error('Error fetching master data:', error);
            throw error;
        }
    }
};
exports.MasterService = MasterService;
exports.MasterService = MasterService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MasterService);
//# sourceMappingURL=master.service.js.map