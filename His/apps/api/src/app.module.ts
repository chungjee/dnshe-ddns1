import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { RedisModule } from '@nestjs-modules/ioredis';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, seconds, ThrottlerGuard } from '@nestjs/throttler';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { CacheModule } from './common/cache/cache.module';
import { CacheInterceptor } from './common/cache/cache.interceptor';
import { AuthModule } from './modules/auth/auth.module';
import { OperationLogModule } from './modules/operation-log/operation-log.module';
import { AdminModule } from './modules/admin/admin.module';
import { AdminDashboardModule } from './modules/admin-dashboard/admin-dashboard.module';
import { AdminAllocationModule } from './modules/admin-allocation/admin-allocation.module';
import { AdminContractModule } from './modules/admin-contract/admin-contract.module';
import { AdminWorkOrderModule } from './modules/admin-work-order/admin-work-order.module';
import { AdminSecurityModule } from './modules/admin-security/admin-security.module';
import { AdminAuditModule } from './modules/admin-audit/admin-audit.module';
import { AdminSettingsModule } from './modules/admin-settings/admin-settings.module';
import { AdminTasksModule } from './modules/admin-tasks/admin-tasks.module';
import { AdminMonitoringModule } from './modules/admin-monitoring/admin-monitoring.module';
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

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 限流模块 - 配置多个限流规则
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: seconds(60),
        limit: 30, // 默认：30 次/分钟
      },
      {
        name: 'strict',
        ttl: seconds(60),
        limit: 5, // 严格：5 次/分钟（用于登录等敏感操作）
      },
    ]),

    // 数据库
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('MYSQL_HOST', 'localhost'),
        port: configService.get<number>('MYSQL_PORT', 3306),
        username: configService.get('MYSQL_USER', 'his2026'),
        password: configService.get('MYSQL_PASSWORD', 'his2026_pass'),
        database: configService.get('MYSQL_DATABASE', 'his2026'),
        entities: [
          'dist/modules/**/*.entity{.ts,.js}',
        ],
        synchronize: false,
        charset: 'utf8mb4',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    // Redis (temporarily disabled)
    // RedisModule.forRootAsync({
    //   imports: [ConfigModule],
    //   useFactory: (configService: ConfigService) => {
    //     return {
    //       host: configService.get('REDIS_HOST', 'localhost'),
    //       port: configService.get<number>('REDIS_PORT', 6379),
    //       password: configService.get('REDIS_PASSWORD'),
    //       db: 0,
    //     } as any;
    //   },
    //   inject: [ConfigService],
    // }),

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
    CacheModule,
    OperationLogModule,
    AdminModule,
    AdminDashboardModule,
    AdminAllocationModule,
    AdminContractModule,
    AdminWorkOrderModule,
    AdminSecurityModule,
    AdminAuditModule,
    AdminSettingsModule,
    AdminTasksModule,
    AdminMonitoringModule,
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