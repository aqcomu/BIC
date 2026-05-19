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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobController = void 0;
const common_1 = require("@nestjs/common");
const job_service_1 = require("./job.service");
const create_job_dto_1 = require("./dto/create-job.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let JobController = class JobController {
    constructor(jobService) {
        this.jobService = jobService;
    }
    async submitJob(createJobDto, req) {
        const userId = req.user?.sub;
        if (!userId) {
            throw new common_1.UnauthorizedException('ไม่พบข้อมูลผู้ใช้จาก Token (req.user.sub) กรุณาตรวจ JwtAuthGuard/JwtStrategy');
        }
        if (!createJobDto?.branchCode || !createJobDto?.inspectionRound || !createJobDto?.visitDate) {
            throw new common_1.BadRequestException('branchCode / inspectionRound / visitDate จำเป็นต้องมี');
        }
        return this.jobService.submitMerJob(createJobDto, Number(userId));
    }
};
exports.JobController = JobController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('submit'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_job_dto_1.CreateJobDto, Object]),
    __metadata("design:returntype", Promise)
], JobController.prototype, "submitJob", null);
exports.JobController = JobController = __decorate([
    (0, common_1.Controller)('api/jobs'),
    __metadata("design:paramtypes", [job_service_1.JobService])
], JobController);
//# sourceMappingURL=job.controller.js.map