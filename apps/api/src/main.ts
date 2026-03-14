import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局配置
  app.enableCors();
  app.setGlobalPrefix('api/v1');

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger 文档
  const config = new DocumentBuilder()
    .setTitle('高校房屋管理信息系统 API')
    .setDescription('高校房屋管理信息系统后端 API 文档')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', '认证相关')
    .addTag('users', '用户管理')
    .addTag('roles', '角色管理')
    .addTag('campuses', '校区管理')
    .addTag('buildings', '楼栋管理')
    .addTag('floors', '楼层管理')
    .addTag('rooms', '房间管理')
    .addTag('staff-housing', '教职工住房')
    .addTag('dormitory', '学生宿舍')
    .addTag('offices', '办公用房')
    .addTag('commercial', '商业用房')
    .addTag('applications', '申请管理')
    .addTag('allocations', '分配管理')
    .addTag('contracts', '合同管理')
    .addTag('repairs', '报修管理')
    .addTag('reports', '统计报表')
    .addTag('visualization', '房源可视化')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 30000;

  await app.listen(port, '127.0.0.1');
  console.log(`应用运行在：http://127.0.0.1:${port}`);
  console.log(`API 文档：http://127.0.0.1:${port}/docs`);
}

bootstrap();
