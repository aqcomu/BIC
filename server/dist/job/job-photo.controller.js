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
exports.JobPhotoController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const prisma_service_1 = require("../prisma/prisma.service");
const fs = require("fs");
let JobPhotoController = class JobPhotoController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async uploadPhotos(files, body) {
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('ไม่พบไฟล์ที่ต้องการอัปโหลด');
        }
        const { jobId, uploadedBy } = body;
        const photoRecords = files.map(file => ({
            jobId,
            fileUrl: `/uploads/jobs/${jobId}/${file.filename}`,
            fileId: file.filename,
            uploadedBy,
            status: 'Uploaded'
        }));
        await this.prisma.jobPhoto.createMany({
            data: photoRecords
        });
        const job = await this.prisma.job.update({
            where: { id: jobId },
            data: {
                status: 'รอตรวจ',
                photoCount: { increment: files.length },
                folderUrl: `/uploads/jobs/${jobId}`
            }
        });
        return {
            success: true,
            message: `อัปโหลดรูปภาพสำเร็จ ${files.length} รูป`,
            jobStatus: job.status
        };
    }
};
exports.JobPhotoController = JobPhotoController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('photos', 20, {
        storage: (0, multer_1.diskStorage)({
            destination: (req, file, cb) => {
                const jobId = req.body.jobId;
                const uploadPath = `./uploads/jobs/${jobId}`;
                if (!fs.existsSync(uploadPath)) {
                    fs.mkdirSync(uploadPath, { recursive: true });
                }
                cb(null, uploadPath);
            },
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
            }
        }),
        fileFilter: (req, file, cb) => {
            if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
                return cb(new common_1.BadRequestException('อนุญาตเฉพาะไฟล์รูปภาพเท่านั้น'), false);
            }
            cb(null, true);
        }
    })),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Object]),
    __metadata("design:returntype", Promise)
], JobPhotoController.prototype, "uploadPhotos", null);
exports.JobPhotoController = JobPhotoController = __decorate([
    (0, common_1.Controller)('api/jobs/photos'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JobPhotoController);
//# sourceMappingURL=job-photo.controller.js.map