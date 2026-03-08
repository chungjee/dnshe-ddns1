import { IsNotEmpty, IsString, MinLength, MaxLength, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: '用户名', example: 'admin' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString()
  username: string;

  @ApiProperty({ description: '密码', example: 'password123' })
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString()
  @MinLength(6, { message: '密码长度不能少于 6 位' })
  password: string;
}

export class RegisterDto {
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

  @ApiProperty({ description: '邮箱', example: 'zhangsan@example.com', required: false })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiProperty({ description: '手机号', example: '13800138000', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20, { message: '手机号长度不能超过 20 位' })
  phone?: string;

  @ApiProperty({
    description: '用户类型',
    example: 'faculty',
    enum: ['faculty', 'student', 'staff', 'admin'],
  })
  @IsNotEmpty({ message: '用户类型不能为空' })
  @IsString()
  userType: string;
}
