import { IsNotEmpty, IsString, IsEmail, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 发送邮箱验证码 DTO
 */
export class SendEmailCodeDto {
  @ApiProperty({ description: '邮箱地址', example: 'zhangsan@example.com' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  @IsEmail({}, { message: '邮箱格式不正确' })
  @MaxLength(255, { message: '邮箱长度不能超过 255 位' })
  email: string;
}

/**
 * 验证邮箱验证码 DTO
 */
export class VerifyEmailCodeDto {
  @ApiProperty({ description: '邮箱地址', example: 'zhangsan@example.com' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  @IsEmail({}, { message: '邮箱格式不正确' })
  email: string;

  @ApiProperty({ description: '6 位验证码', example: '123456' })
  @IsNotEmpty({ message: '验证码不能为空' })
  @IsString()
  @MinLength(6, { message: '验证码必须是 6 位' })
  @MaxLength(6, { message: '验证码必须是 6 位' })
  code: string;
}
