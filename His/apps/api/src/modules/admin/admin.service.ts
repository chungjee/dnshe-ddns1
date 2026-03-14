import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { AdminUser } from './entities/admin-user.entity';
import { CreateAdminUserDto, UpdateAdminUserDto, QueryAdminUserDto } from './dto/admin-user.dto';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(AdminUser)
    private adminRepository: Repository<AdminUser>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(query: QueryAdminUserDto) {
    const { page = 1, limit = 10, keyword, dataScope } = query;
    
    const queryBuilder = this.adminRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user');

    if (keyword) {
      queryBuilder.andWhere(
        '(user.username LIKE :keyword OR user.real_name LIKE :keyword OR user.email LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (dataScope) {
      queryBuilder.andWhere('admin.data_scope = :dataScope', { dataScope });
    }

    const [data, total] = await queryBuilder
      .orderBy('admin.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const admin = await this.adminRepository
      .createQueryBuilder('admin')
      .leftJoinAndSelect('admin.user', 'user')
      .where('admin.id = :id', { id })
      .getOne();

    if (!admin) {
      throw new NotFoundException(`管理员 ${id} 不存在`);
    }
    return admin;
  }

  async findByUserId(userId: number): Promise<AdminUser | null> {
    return this.adminRepository.findOne({
      where: { userId },
      relations: ['user'],
    });
  }

  async create(createAdminUserDto: CreateAdminUserDto) {
    // 检查用户是否存在
    const user = await this.userRepository.findOne({ where: { id: createAdminUserDto.userId } });
    if (!user) {
      throw new NotFoundException(`用户 ${createAdminUserDto.userId} 不存在`);
    }

    // 检查是否已是管理员
    const existing = await this.adminRepository.findOne({ where: { userId: createAdminUserDto.userId } });
    if (existing) {
      throw new BadRequestException('该用户已是管理员');
    }

    const admin = this.adminRepository.create(createAdminUserDto);
    return this.adminRepository.save(admin);
  }

  async update(id: number, updateAdminUserDto: UpdateAdminUserDto) {
    const admin = await this.findOne(id);
    Object.assign(admin, updateAdminUserDto);
    return this.adminRepository.save(admin);
  }

  async remove(id: number) {
    const admin = await this.findOne(id);
    return this.adminRepository.remove(admin);
  }

  async checkAdminPermission(userId: number, permissionCode: string): Promise<boolean> {
    const admin = await this.adminRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!admin) {
      return false;
    }

    // 超级管理员拥有所有权限
    if (admin.isSuperAdmin) {
      return true;
    }

    // TODO: 检查具体权限
    return false;
  }

  async getAdminMenu(userId: number) {
    const admin = await this.adminRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!admin) {
      return [];
    }

    if (admin.isSuperAdmin) {
      // 返回完整菜单树
      return this.buildFullMenuTree();
    }

    // TODO: 根据权限返回菜单
    return this.buildFullMenuTree();
  }

  private buildFullMenuTree() {
    return [
      {
        key: '/admin/dashboard',
        icon: 'DashboardOutlined',
        label: '仪表盘',
      },
      {
        key: '/admin/users',
        icon: 'UserOutlined',
        label: '用户管理',
      },
      {
        key: '/admin/roles',
        icon: 'TeamOutlined',
        label: '角色管理',
      },
      {
        key: '/admin/permissions',
        icon: 'SafetyOutlined',
        label: '权限管理',
      },
      {
        key: '/admin/allocations',
        icon: 'SwapOutlined',
        label: '分配监管',
      },
      {
        key: '/admin/contracts',
        icon: 'FileTextOutlined',
        label: '合同监管',
      },
      {
        key: '/admin/work-orders',
        icon: 'ToolOutlined',
        label: '工单监管',
      },
      {
        key: '/admin/logs',
        icon: 'HistoryOutlined',
        label: '日志审计',
        children: [
          { key: '/admin/logs/operations', label: '操作日志' },
          { key: '/admin/logs/login', label: '登录日志' },
        ],
      },
      {
        key: '/admin/security',
        icon: 'SecurityScanOutlined',
        label: '安全风控',
      },
      {
        key: '/admin/settings',
        icon: 'SettingOutlined',
        label: '系统配置',
      },
      {
        key: '/admin/tasks',
        icon: 'ClockCircleOutlined',
        label: '定时任务',
      },
      {
        key: '/admin/monitoring',
        icon: 'MonitorOutlined',
        label: '系统监控',
      },
    ];
  }
}
