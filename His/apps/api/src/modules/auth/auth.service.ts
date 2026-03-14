import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';
import * as crypto from 'crypto';

export interface LoginPayload {
  id: number;
  username: string;
  realName: string;
  userType: string;
  roleId?: number;
  permissions?: string[];
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { username } });
    const hash = crypto.createHash('sha256').update(password).digest('hex');
    if (user && hash === user.passwordHash) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    // 获取用户角色和权限
    const role = user.roleId ? await this.roleRepository.findOne({ where: { id: user.roleId } }) : null;
    const permissions = role?.permissions || [];

    // 系统管理员拥有所有权限
    if (user.userType === 'admin') {
      permissions.push('*:*:*');
    }

    const payload: LoginPayload = {
      id: user.id,
      username: user.username,
      realName: user.realName,
      userType: user.userType,
      roleId: user.roleId,
      permissions,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
        roleId: user.roleId,
        permissions,
      },
    };
  }

  async register(userData: any) {
    const existingUser = await this.userRepository.findOne({
      where: { username: userData.username },
    });

    if (existingUser) {
      throw new UnauthorizedException('用户名已存在');
    }

    const hashedPassword = crypto.createHash('sha256').update(userData.password || '').digest('hex');

    const user = this.userRepository.create({
      ...userData,
      passwordHash: hashedPassword,
    });

    return this.userRepository.save(user);
  }

  async refreshToken(user: any) {
    // 获取用户角色和权限
    const role = user.roleId ? await this.roleRepository.findOne({ where: { id: user.roleId } }) : null;
    const permissions = role?.permissions || [];

    // 系统管理员拥有所有权限
    if (user.userType === 'admin') {
      permissions.push('*:*:*');
    }

    const payload: LoginPayload = {
      id: user.id,
      username: user.username,
      realName: user.realName,
      userType: user.userType,
      roleId: user.roleId,
      permissions,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
        roleId: user.roleId,
        permissions,
      },
    };
  }
}
