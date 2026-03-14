import { Controller, Get, Query, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SsoService } from './sso.service';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('SSO 认证')
@Controller('auth/sso')
export class SsoController {
  constructor(
    private ssoService: SsoService,
    private jwtService: JwtService,
  ) {}

  @Get('exchange')
  @ApiOperation({ summary: 'Token 交换 - 获取用户信息并生成 JWT' })
  async exchangeToken(@Query('access_token') accessToken: string) {
    const user = await this.ssoService.exchangeToken(accessToken);
    
    const jwt = this.jwtService.sign({
      userId: user.id,
      username: user.username,
      roleId: user.roleId,
      roleCode: user.roleCode,
    });

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          realName: user.realName,
          email: user.email,
          userType: user.userType,
          role: {
            id: user.roleId,
            code: user.roleCode,
            name: user.roleName,
          },
        },
        token: jwt,
      },
    };
  }

  @Get('verify')
  @ApiOperation({ summary: '验证 SSO Token（无映射时不抛错，用于绑定流程）' })
  async verifyToken(@Query('access_token') accessToken: string) {
    const result = await this.ssoService.verifySsoToken(accessToken);
    
    if (result.hasMapping && result.user) {
      // 已有映射，直接生成 JWT
      const jwt = this.jwtService.sign({
        userId: result.user.id,
        username: result.user.username,
        roleId: result.user.roleId,
        roleCode: result.user.roleCode,
      });

      return {
        success: true,
        data: {
          hasMapping: true,
          user: result.user,
          token: jwt,
        },
      };
    } else {
      // 无映射，返回 SSO 用户信息供绑定使用
      return {
        success: true,
        data: {
          hasMapping: false,
          ssoUserId: result.ssoUserId,
          ssoUserName: result.ssoUserName,
        },
      };
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'SSO 登出' })
  async logout() {
    return { success: true, message: '已登出' };
  }

  @Post('mapping')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建 SSO 用户映射' })
  async createMapping(
    @Body() body: {
      ssoUserId: number;
      ssoUserName: string;
      hisUserId: number;
      hisUsername: string;
      realName?: string;
      email?: string;
      userType?: string;
      roleId?: number;
    },
  ) {
    const mapping = await this.ssoService.createMapping(
      body.ssoUserId,
      body.ssoUserName,
      body.hisUserId,
      body.hisUsername,
      body.realName,
      body.email,
      body.userType,
      body.roleId,
    );

    return {
      success: true,
      data: mapping,
    };
  }

  @Get('mappings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取所有 SSO 用户映射' })
  async getMappings() {
    const mappings = await this.ssoService.findAllMappings();
    return {
      success: true,
      data: mappings,
    };
  }

  @Post('mappings/:id/deactivate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '禁用 SSO 用户映射' })
  async deactivateMapping(@Body() body: { id: number }) {
    await this.ssoService.deactivateMapping(body.id);
    return {
      success: true,
      message: '映射已禁用',
    };
  }

  @Get('config')
  @ApiOperation({ summary: '获取 SSO 配置信息（公开）' })
  getSsoConfig() {
    return {
      success: true,
      data: {
        ssoEnabled: true,
        ssoServerUrl: process.env.SSO_SERVER_URL || 'https://chungjee.familyds.org:9843',
        appId: process.env.SSO_APP_ID ? '***' + process.env.SSO_APP_ID.slice(-4) : null,
      },
    };
  }
}
