import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * 权限装饰器
 * 用于标记需要特定权限的接口
 * 
 * @example
 * @Get()
 * @Permissions('campus:list')
 * async findAll() { ... }
 * 
 * @Post()
 * @Permissions('campus:create', 'campus:manage')
 * async create() { ... }
 */
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
