import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, seconds, minutes, ThrottlerGuard } from '@nestjs/throttler';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { CacheModule } from './common/cache/cache.module';
import { CacheInterceptor } from './common/cache/cache.interceptor';
import { AuthModule } from './modules/auth/auth.module';
import { OperationLogModule } from './modules/operation-log/operation-log.module';
import { AdminModule } from './modules/admin/admin.module';
import { AssetModule } from './modules/asset/asset.module';
import { SearchModule } from './modules/search/search.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { CampusModule } from './modules/campus/campus.module';
import { BuildingModule } from './modules/building/building.module';
import { FloorModule } from './modules/floor/floor.module';
import { RoomModule } from './modules/room/room.module';
import { OfficeModule } from './modules/office/office.module';
import { ApplicationModule } from './modules/application/application.module';
import { AllocationModule } from './modules/allocation/allocation.module';
import { ContractModule } from './modules/contract/contract.module';
import { RepairModule } from './modules/repair/repair.module';
import { WorkOrderModule } from './modules/work-order/work-order.module';
import { ReportModule } from './modules/report/report.module';
import { VisualizationModule } from './modules/visualization/visualization.module';
import { FileUploadModule } from './modules/file-upload/file-upload.module';
import { StaffHousingModule } from './modules/staff-housing/staff-housing.module';
import { DormitoryModule } from './modules/dormitory/dormitory.module';
import { CommercialModule } from './modules/commercial/commercial.module';
import { AdminDashboardModule } from './modules/admin-dashboard/admin-dashboard.module';
import { AdminSecurityModule } from './modules/admin-security/admin-security.module';
import { AdminSettingsModule } from './modules/admin-settings/admin-settings.module';
import { AdminAllocationModule } from './modules/admin-allocation/admin-allocation.module';
import { AdminContractModule } from './modules/admin-contract/admin-contract.module';
import { AdminWorkOrderModule } from './modules/admin-work-order/admin-work-order.module';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 限流模块 - 调整限制为 100 次/分钟，适合开发环境
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: seconds(60),
        limit: 100, // 提高到 100 次/分钟
      },
      {
        name: 'strict',
        ttl: seconds(60),
        limit: 10, // 登录等敏感操作：10 次/分钟
      },
    ]),

    // 缓存模块
    CacheModule,

    // 业务模块
    AuthModule,
    UserModule,
    RoleModule,
    CampusModule,
    BuildingModule,
    FloorModule,
    RoomModule,
    OfficeModule,
    ApplicationModule,
    AllocationModule,
    ContractModule,
    RepairModule,
    WorkOrderModule,
    ReportModule,
    VisualizationModule,
    FileUploadModule,
    StaffHousingModule,
    DormitoryModule,
    CommercialModule,
    AdminModule,
    AdminDashboardModule,
    AdminSecurityModule,
    AdminSettingsModule,
    AdminAllocationModule,
    AdminContractModule,
    AdminWorkOrderModule,
    AssetModule,
    SearchModule,
    OperationLogModule,
    CacheModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
  ],
})
export class AppModule {}
