import { IsNotEmpty, IsString, IsOptional, IsNumber, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 验证 HIS 账号密码 DTO
 */
export class VerifyCredentialsDto {
  @ApiProperty({ description: 'HIS 用户名', example: 'zhangsan' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString()
  @MinLength(3, { message: '用户名长度不能少于 3 位' })
  @MaxLength(50, { message: '用户名长度不能超过 50 位' })
  username: string;

  @ApiProperty({ description: '密码', example: 'password123' })
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString()
  password: string;
}

/**
 * 绑定现有账号 DTO
 */
export class BindAccountDto {
  @ApiProperty({ description: 'HIS 用户 ID', example: 1 })
  @IsNotEmpty({ message: '用户 ID 不能为空' })
  @IsNumber()
  hisUserId: number;

  @ApiProperty({ description: 'HIS 用户名', example: 'zhangsan' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString()
  hisUsername: string;
}

/**
 * 注册并绑定 DTO
 */
export class RegisterAndBindDto {
  @ApiProperty({ description: '用户名', example: 'zhangsan' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString()
  @MinLength(3, { message: '用户名长度不能少于 3 位' })
  @MaxLength(50, { message: '用户名长度不能超过 50 位' })
  username: string;

  @ApiProperty({ description: '密码', example: 'password123' })
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString()
  @MinLength(6, { message: '密码长度不能少于 6 位' })
  @MaxLength(20, { message: '密码长度不能超过 20 位' })
  password: string;

  @ApiProperty({ description: '真实姓名', example: '张三' })
  @IsNotEmpty({ message: '真实姓名不能为空' })
  @IsString()
  @MaxLength(50, { message: '真实姓名长度不能超过 50 位' })
  realName: string;

  @ApiProperty({ description: '邮箱', example: 'zhangsan@example.com' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  @IsString()
  email: string;

  @ApiProperty({ description: '用户类型', example: 'faculty', enum: ['faculty', 'student', 'staff', 'admin'] })
  @IsNotEmpty({ message: '用户类型不能为空' })
  @IsString()
  userType: string;

  @ApiProperty({ description: '是否已验证邮箱', example: true })
  @IsNotEmpty({ message: '邮箱验证状态不能为空' })
  emailVerified: boolean;

  @ApiProperty({ description: '手机号', required: false, example: '13800138000' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;
}
