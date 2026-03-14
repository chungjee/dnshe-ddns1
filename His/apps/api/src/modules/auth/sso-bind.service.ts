import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { SsoUserMapping } from './entities/sso-user-mapping.entity';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { UserLevelLog } from '../user/entities/user-level-log.entity';
import { EmailService } from '../common/email/email.service';

export interface SsoTempTokenPayload {
  ssoUserId: number;
  ssoUserName: string;
}

export interface TempTokenResult {
  token: string;
  expiresAt: Date;
}

@Injectable()
export class SsoBindService {
  private readonly logger = new Logger(SsoBindService.name);
  private readonly tempTokenExpiryMinutes: number;
  private readonly emailCodeExpiryMinutes: number;
  private readonly emailCodeMaxAttempts: number;
  private readonly isDevelopment: boolean;

  constructor(
    @InjectRepository(SsoUserMapping)
    private ssoMappingRepo: Repository<SsoUserMapping>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Role)
    private roleRepo: Repository<Role>,
    @InjectRepository(UserLevelLog)
    private levelLogRepo: Repository<UserLevelLog>,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {
    this.tempTokenExpiryMinutes = parseInt(process.env.SSO_TEMP_TOKEN_EXPIRY_MINUTES || '10');
    this.emailCodeExpiryMinutes = parseInt(process.env.SSO_EMAIL_CODE_EXPIRY_MINUTES || '10');
    this.emailCodeMaxAttempts = parseInt(process.env.SSO_EMAIL_CODE_MAX_ATTEMPTS || '5');
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  /**
   * 生成临时 Token
   */
  async createTempToken(ssoUserId: number, ssoUserName: string): Promise<TempTokenResult> {
    // 清理过期 token
    await this.cleanupExpiredTempTokens();

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.tempTokenExpiryMinutes);

    const tempToken = { token, ssoUserId, ssoUserName, expiresAt, isUsed: false };
    await this.ssoMappingRepo.query(
      'INSERT INTO sso_temp_tokens (token, sso_user_id, sso_user_name, expires_at, is_used) VALUES (?, ?, ?, ?, 0)',
      [token, ssoUserId, ssoUserName, expiresAt]
    );

    this.logger.log(`临时 Token 已生成: ${token.substring(0, 8)}...`);
    return { token, expiresAt };
  }

  /**
   * 验证临时 Token
   */
  async verifyTempToken(token: string): Promise<SsoTempTokenPayload> {
    const result = await this.ssoMappingRepo.query(
      'SELECT * FROM sso_temp_tokens WHERE token = ? AND is_used = 0 AND expires_at > NOW()',
      [token]
    );

    if (!result || result.length === 0) {
      throw new UnauthorizedException('临时 Token 无效或已过期');
    }

    const row = result[0];
    return { ssoUserId: row.sso_user_id, ssoUserName: row.sso_user_name };
  }

  /**
   * 标记临时 Token 为已使用
   */
  async markTempTokenAsUsed(token: string): Promise<void> {
    await this.ssoMappingRepo.query(
      'UPDATE sso_temp_tokens SET is_used = 1, used_at = NOW() WHERE token = ?',
      [token]
    );
  }

  /**
   * 清理过期临时 Token
   */
  async cleanupExpiredTempTokens(): Promise<void> {
    await this.ssoMappingRepo.query(
      'DELETE FROM sso_temp_tokens WHERE expires_at < NOW() OR (is_used = 1 AND used_at < DATE_SUB(NOW(), INTERVAL 1 DAY))'
    );
  }

  /**
   * 智能推荐：查找用户名匹配的 HIS 用户
   */
  async findRecommendation(ssoUserName: string): Promise<{ matchType: string; user: Partial<User> } | null> {
    // 用户名精确匹配
    const user = await this.userRepo.findOne({ where: { username: ssoUserName } });
    
    if (user) {
      return {
        matchType: 'username',
        user: { id: user.id, username: user.username, realName: user.realName, email: user.email },
      };
    }

    return null;
  }

  /**
   * 验证 HIS 账号密码
   */
  async verifyCredentials(username: string, password: string): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({ where: { username } });
    
    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const hash = crypto.createHash('sha256').update(password).digest('hex');
    if (hash !== user.passwordHash) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    return { id: user.id, username: user.username, realName: user.realName, email: user.email };
  }

  /**
   * 绑定现有账号
   */
  async bindAccount(
    ssoUserId: number,
    ssoUserName: string,
    hisUserId: number,
    hisUsername: string,
  ): Promise<{ token: string; user: any }> {
    // 检查是否已存在映射
    const existingMapping = await this.ssoMappingRepo.findOne({ where: { ssoUserId } });
    if (existingMapping) {
      throw new BadRequestException('该 SSO 账号已绑定其他用户');
    }

    // 获取用户信息
    const user = await this.userRepo.findOne({ where: { id: hisUserId } });
    if (!user) {
      throw new BadRequestException('HIS 用户不存在');
    }

    // 获取默认角色（user=2）
    const defaultRole = await this.roleRepo.findOne({ where: { id: 2 } });

    // 创建映射
    const mapping = this.ssoMappingRepo.create({
      ssoUserId,
      ssoUserName,
      hisUserId,
      hisUsername,
      realName: user.realName,
      email: user.email,
      userType: user.userType as any,
      roleId: defaultRole?.id || 2,
      isActive: true,
    });

    await this.ssoMappingRepo.save(mapping);

    // 生成 JWT token
    const jwt = this.jwtService.sign({
      userId: user.id,
      username: user.username,
      roleId: defaultRole?.id || 2,
      roleCode: defaultRole?.code || 'user',
    });

    return {
      token: jwt,
      user: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        email: user.email,
        userType: user.userType,
        role: { id: defaultRole?.id || 2, code: defaultRole?.code || 'user', name: defaultRole?.name || '普通用户' },
      },
    };
  }

  /**
   * 发送邮箱验证码
   */
  async sendEmailCode(email: string): Promise<void> {
    // 清理过期验证码
    await this.cleanupExpiredEmailCodes();

    // 生成 6 位数字验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.emailCodeExpiryMinutes);

    // 保存验证码
    await this.ssoMappingRepo.query(
      'INSERT INTO sso_email_verifications (email, code, expires_at, is_verified, attempt_count) VALUES (?, ?, ?, 0, 0)',
      [email, code, expiresAt]
    );

    // 发送邮件
    const success = await this.emailService.sendVerificationCode(email, code);
    if (!success && !this.isDevelopment) {
      this.logger.warn('邮件发送失败，但已允许继续（降级模式）');
    }
  }

  /**
   * 验证邮箱验证码
   */
  async verifyEmailCode(email: string, code: string): Promise<void> {
    const result = await this.ssoMappingRepo.query(
      'SELECT * FROM sso_email_verifications WHERE email = ? AND code = ? AND is_verified = 0 AND expires_at > NOW()',
      [email, code]
    );

    if (!result || result.length === 0) {
      // 更新尝试次数
      await this.ssoMappingRepo.query(
        'UPDATE sso_email_verifications SET attempt_count = attempt_count + 1 WHERE email = ? AND expires_at > NOW()',
        [email]
      );

      const attempts = await this.ssoMappingRepo.query(
        'SELECT attempt_count FROM sso_email_verifications WHERE email = ? AND expires_at > NOW()',
        [email]
      );

      if (attempts && attempts[0] && attempts[0].attempt_count >= this.emailCodeMaxAttempts) {
        throw new BadRequestException('验证失败次数过多，请重新发送验证码');
      }

      throw new UnauthorizedException('验证码无效或已过期');
    }

    // 标记为已验证
    await this.ssoMappingRepo.query(
      'UPDATE sso_email_verifications SET is_verified = 1, verified_at = NOW() WHERE email = ? AND code = ?',
      [email, code]
    );
  }

  /**
   * 清理过期邮箱验证码
   */
  async cleanupExpiredEmailCodes(): Promise<void> {
    await this.ssoMappingRepo.query(
      'DELETE FROM sso_email_verifications WHERE expires_at < NOW() OR (is_verified = 1 AND verified_at < DATE_SUB(NOW(), INTERVAL 1 DAY))'
    );
  }

  /**
   * 注册并绑定
   */
  async registerAndBind(
    ssoUserId: number,
    ssoUserName: string,
    userData: {
      username: string;
      password: string;
      realName: string;
      email: string;
      userType: string;
      phone?: string;
    },
    emailVerified: boolean,
  ): Promise<{ token: string; user: any }> {
    // 开发环境跳过邮箱验证
    if (!this.isDevelopment && !emailVerified) {
      throw new BadRequestException('请先完成邮箱验证');
    }

    // 检查用户名是否已存在
    const existingUser = await this.userRepo.findOne({ where: { username: userData.username } });
    if (existingUser) {
      throw new BadRequestException('用户名已存在');
    }

    // 检查 SSO 是否已绑定
    const existingMapping = await this.ssoMappingRepo.findOne({ where: { ssoUserId } });
    if (existingMapping) {
      throw new BadRequestException('该 SSO 账号已绑定其他用户');
    }

    // 创建用户
    const hashedPassword = crypto.createHash('sha256').update(userData.password).digest('hex');
    const user = this.userRepo.create({
      username: userData.username,
      passwordHash: hashedPassword,
      realName: userData.realName,
      email: userData.email,
      phone: userData.phone,
      userType: userData.userType,
      status: 1,
    });

    await this.userRepo.save(user);

    // 获取默认角色（user=2）
    const defaultRole = await this.roleRepo.findOne({ where: { id: 2 } });

    // 创建 SSO 映射
    const mapping = this.ssoMappingRepo.create({
      ssoUserId,
      ssoUserName,
      hisUserId: user.id,
      hisUsername: user.username,
      realName: user.realName,
      email: user.email,
      userType: user.userType as any,
      roleId: defaultRole?.id || 2,
      isActive: true,
    });

    await this.ssoMappingRepo.save(mapping);

    // 生成 JWT token
    const jwt = this.jwtService.sign({
      userId: user.id,
      username: user.username,
      roleId: defaultRole?.id || 2,
      roleCode: defaultRole?.code || 'user',
    });

    return {
      token: jwt,
      user: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        email: user.email,
        userType: user.userType,
        role: { id: defaultRole?.id || 2, code: defaultRole?.code || 'user', name: defaultRole?.name || '普通用户' },
      },
    };
  }

  /**
   * 调整用户等级
   */
  async changeUserLevel(
    userId: number,
    newRoleId: number,
    changedBy: number,
    reason?: string,
  ): Promise<void> {
    // 验证角色存在
    const role = await this.roleRepo.findOne({ where: { id: newRoleId } });
    if (!role) {
      throw new BadRequestException('角色不存在');
    }

    // 获取当前映射
    const mapping = await this.ssoMappingRepo.findOne({ where: { hisUserId: userId } });
    const oldRoleId = mapping?.roleId || null;

    // 更新角色
    await this.ssoMappingRepo.update({ hisUserId: userId }, { roleId: newRoleId });

    // 记录日志
    const log = this.levelLogRepo.create({
      userId,
      oldRoleId: oldRoleId ?? undefined,
      newRoleId,
      changedBy,
      reason,
    });
    await this.levelLogRepo.save(log);

    this.logger.log(`用户 ${userId} 等级已调整：${oldRoleId} -> ${newRoleId}`);
  }
}
