"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const auth_module_1 = require("./auth/auth.module");
const prisma_service_1 = require("./prisma/prisma.service");
const admin_module_1 = require("./admin/admin.module");
const admin_master_module_1 = require("./admin-master/admin-master.module");
const job_controller_1 = require("./job/job.controller");
const job_service_1 = require("./job/job.service");
const job_photo_controller_1 = require("./job/job-photo.controller");
const master_controller_1 = require("./master/master.controller");
const master_service_1 = require("./master/master.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            admin_master_module_1.AdminMasterModule,
        ],
        controllers: [
            job_controller_1.JobController,
            job_photo_controller_1.JobPhotoController,
            master_controller_1.MasterController,
        ],
        providers: [
            prisma_service_1.PrismaService,
            job_service_1.JobService,
            master_service_1.MasterService,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map