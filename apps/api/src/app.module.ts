import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@nestjs-modules/ioredis';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CampusModule } from './modules/campus/campus.module';
import { BuildingModule } from './modules/building/building.module';
import { FloorModule } from './modules/floor/floor.module';
import { RoomModule } from './modules/room/room.module';
import { OfficeModule } from './modules/office/office.module';
import { ApplicationModule } from './modules/application/application.module';
import { AllocationModule } from './modules/allocation/allocation.module';
import { ContractModule } from './modules/contract/contract.module';
import { ReportModule } from './modules/report/report.module';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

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
        entities: [__dirname + '/modules/**/entities/*.entity{.ts,.js}'],
        synchronize: configService.get('NODE_ENV') === 'development',
        charset: 'utf8mb4',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    // Redis
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        return {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: configService.get('REDIS_PASSWORD'),
          db: 0,
        } as any;
      },
      inject: [ConfigService],
    }),

    // 业务模块
    AuthModule,
    UserModule,
    CampusModule,
    BuildingModule,
    FloorModule,
    RoomModule,
    OfficeModule,
    ApplicationModule,
    AllocationModule,
    ContractModule,
    ReportModule,
  ],
})
export class AppModule {}
