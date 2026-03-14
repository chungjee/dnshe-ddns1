import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SsoBindService } from './sso-bind.service';
import { VerifyCredentialsDto, BindAccountDto, RegisterAndBindDto } from './dto/sso-bind.dto';
import { SendEmailCodeDto, VerifyEmailCodeDto } from './dto/email-verify.dto';
import { TempTokenGuard } from './guards/temp-token.guard';

@ApiTags('SSO 绑定')
@Controller('auth/sso')
export class SsoBindController {
  constructor(private ssoBindService: SsoBindService) {}

  @Get('temp-token')
  @ApiOperation({ summary: '获取临时 Token（SSO callback 调用）' })
  async getTempToken(@Query('access_token') accessToken: string) {
    // 注意：这里需要调用 SSO service 验证 access_token
    // 为简化实现，假设已经验证通过，直接生成临时 token
    // 实际应该在参数中包含 ssoUserId 和 ssoUserName
    throw new Error('此接口需要与 SSO service 集成，请先调用 /auth/sso/exchange 获取用户信息');
  }

  @Get('recommend')
  @UseGuards(TempTokenGuard)
  @ApiOperation({ summary: '获取智能推荐（用户名匹配）' })
  async getRecommendation(@Headers('x-sso-user-id') ssoUserId: number, @Headers('x-sso-user-name') ssoUserName: string) {
    const recommendation = await this.ssoBindService.findRecommendation(ssoUserName);
    return {
      success: true,
      data: recommendation || { matchType: null, user: null },
    };
  }

  @Post('bind/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '验证 HIS 账号密码' })
  async verifyCredentials(@Body() dto: VerifyCredentialsDto) {
    const user = await this.ssoBindService.verifyCredentials(dto.username, dto.password);
    return {
      success: true,
      data: user,
    };
  }

  @Post('bind')
  @UseGuards(TempTokenGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '绑定现有账号' })
  async bindAccount(
    @Headers('x-sso-user-id') ssoUserId: number,
    @Headers('x-sso-user-name') ssoUserName: string,
    @Body() dto: BindAccountDto,
  ) {
    const result = await this.ssoBindService.bindAccount(
      ssoUserId,
      ssoUserName,
      dto.hisUserId,
      dto.hisUsername,
    );
    return {
      success: true,
      data: result,
    };
  }

  @Post('send-code')
  @UseGuards(TempTokenGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送邮箱验证码' })
  async sendEmailCode(@Body() dto: SendEmailCodeDto) {
    await this.ssoBindService.sendEmailCode(dto.email);
    return {
      success: true,
      message: '验证码已发送',
    };
  }

  @Post('verify-code')
  @UseGuards(TempTokenGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '验证邮箱验证码' })
  async verifyEmailCode(@Body() dto: VerifyEmailCodeDto) {
    await this.ssoBindService.verifyEmailCode(dto.email, dto.code);
    return {
      success: true,
      message: '验证成功',
    };
  }

  @Post('register')
  @UseGuards(TempTokenGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '注册并绑定' })
  async registerAndBind(
    @Headers('x-sso-user-id') ssoUserId: number,
    @Headers('x-sso-user-name') ssoUserName: string,
    @Body() dto: RegisterAndBindDto,
  ) {
    const result = await this.ssoBindService.registerAndBind(
      ssoUserId,
      ssoUserName,
      {
        username: dto.username,
        password: dto.password,
        realName: dto.realName,
        email: dto.email,
        userType: dto.userType,
        phone: dto.phone,
      },
      dto.emailVerified,
    );
    return {
      success: true,
      data: result,
    };
  }
}
