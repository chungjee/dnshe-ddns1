import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { SsoUserMapping } from './entities/sso-user-mapping.entity';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';

export interface SsoUserInfo {
  id: number;
  username: string;
  realName: string;
  email: string;
  userType: string;
  roleId: number;
  roleCode: string;
  roleName: string;
}

export interface SsoUserInfoWithMapping {
  hasMapping: boolean;
  ssoUserId?: number;
  ssoUserName?: string;
  user?: SsoUserInfo;
}

@Injectable()
export class SsoService {
  constructor(
    private configService: ConfigService,
    @InjectRepository(SsoUserMapping)
    private ssoUserMappingRepository: Repository<SsoUserMapping>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  private readonly ssoConfig = {
    server: this.configService.get('SSO_SERVER_URL') || 'https://chungjee.familyds.org:9843',
    appId: this.configService.get('SSO_APP_ID') || 'f48255f3491efa04bb2fca9ae8d5a246',
  };

  async exchangeToken(accessToken: string): Promise<SsoUserInfo> {
    if (!accessToken) {
      throw new UnauthorizedException('access_token 不能为空');
    }

    try {
      console.log('SSO: 正在验证 access_token...');
      const response = await axios.get(
        `${this.ssoConfig.server}/webman/sso/SSOAccessToken.cgi`,
        {
          params: {
            action: 'exchange',
            access_token: accessToken,
            app_id: this.ssoConfig.appId,
          },
          timeout: 10000,
        }
      );

      console.log('SSO: 响应:', JSON.stringify(response.data));

      if (response.data.success) {
        const { user_id, user_name } = response.data.data;
        console.log(`SSO: 用户验证成功 - user_id: ${user_id}, user_name: ${user_name}`);
        
        const localUser = await this.findLocalUserBySSO(user_id);
        
        if (!localUser) {
          console.warn(`SSO: 用户 ${user_id} 未在本地系统中注册`);
          throw new UnauthorizedException(
            `用户未在 HIS2026 系统中注册 (SSO ID: ${user_id})，请联系管理员创建映射`
          );
        }
        
        return localUser;
      } else {
        const errorMsg = response.data.error || '未知错误';
        console.error('SSO: 验证失败:', errorMsg);
        
        if (errorMsg === 'invalid_token') {
          throw new UnauthorizedException('Token 已过期或无效，请重新登录');
        } else if (errorMsg === 'invalid_app_id') {
          throw new UnauthorizedException('应用配置错误，请联系管理员');
        } else {
          throw new UnauthorizedException(`SSO 验证失败：${errorMsg}`);
        }
      }
    } catch (error: any) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      
      console.error('SSO: 请求异常:', error.message);
      
      if (error.code === 'ECONNREFUSED') {
        throw new UnauthorizedException('无法连接 SSO 服务器，请稍后重试');
      } else if (error.code === 'ETIMEDOUT') {
        throw new UnauthorizedException('SSO 服务器响应超时，请稍后重试');
      } else {
        throw new UnauthorizedException(`SSO 验证失败：${error.message}`);
      }
    }
  }

  /**
   * 验证 SSO Token 并返回用户信息（无映射时不抛错）
   * 用于 SSO 绑定流程
   */
  async verifySsoToken(accessToken: string): Promise<SsoUserInfoWithMapping> {
    if (!accessToken) {
      throw new UnauthorizedException('access_token 不能为空');
    }

    try {
      console.log('SSO: 正在验证 access_token...');
      const response = await axios.get(
        `${this.ssoConfig.server}/webman/sso/SSOAccessToken.cgi`,
        {
          params: {
            action: 'exchange',
            access_token: accessToken,
            app_id: this.ssoConfig.appId,
          },
          timeout: 10000,
        }
      );

      console.log('SSO: 响应:', JSON.stringify(response.data));

      if (response.data.success) {
        const { user_id, user_name } = response.data.data;
        console.log(`SSO: 用户验证成功 - user_id: ${user_id}, user_name: ${user_name}`);
        
        const localUser = await this.findLocalUserBySSO(user_id);
        
        return {
          hasMapping: !!localUser,
          ssoUserId: user_id,
          ssoUserName: user_name,
          user: localUser || undefined,
        };
      } else {
        const errorMsg = response.data.error || '未知错误';
        console.error('SSO: 验证失败:', errorMsg);
        throw new UnauthorizedException(`SSO 验证失败：${errorMsg}`);
      }
    } catch (error: any) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      
      console.error('SSO: 请求异常:', error.message);
      throw new UnauthorizedException(`SSO 验证失败：${error.message}`);
    }
  }

  private async findLocalUserBySSO(ssoUserId: number): Promise<SsoUserInfo | null> {
    const mapping = await this.ssoUserMappingRepository.findOne({
      where: { ssoUserId, isActive: true },
    });

    if (!mapping) {
      return null;
    }

    const user = await this.userRepository.findOne({
      where: { id: mapping.hisUserId, status: 1 },
    });

    if (!user) {
      return null;
    }

    const roles = await this.roleRepository.find();
    const roleId = mapping.roleId || 1;
    const role = roles.find(r => r.id === roleId) || roles[0];

    return {
      id: user.id,
      username: user.username,
      realName: user.realName || mapping.realName,
      email: user.email || mapping.email,
      userType: user.userType || mapping.userType,
      roleId: role?.id || 1,
      roleCode: role?.code || 'user',
      roleName: role?.name || '普通用户',
    };
  }

  async createMapping(
    ssoUserId: number,
    ssoUserName: string,
    hisUserId: number,
    hisUsername: string,
    realName?: string,
    email?: string,
    userType?: string,
    roleId?: number,
  ): Promise<SsoUserMapping> {
    const mapping = this.ssoUserMappingRepository.create({
      ssoUserId,
      ssoUserName,
      hisUserId,
      hisUsername,
      realName,
      email,
      userType: userType as any,
      roleId,
      isActive: true,
    });

    return this.ssoUserMappingRepository.save(mapping);
  }

  async findAllMappings(): Promise<SsoUserMapping[]> {
    return this.ssoUserMappingRepository.find();
  }

  async findMappingByHisUserId(hisUserId: number): Promise<SsoUserMapping | null> {
    return this.ssoUserMappingRepository.findOne({
      where: { hisUserId },
    });
  }

  async deactivateMapping(id: number): Promise<void> {
    await this.ssoUserMappingRepository.update(id, { isActive: false });
  }
}
