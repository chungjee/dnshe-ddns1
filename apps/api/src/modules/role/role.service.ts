import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async findAll() {
    return this.roleRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    return this.roleRepository.findOne({ where: { id } });
  }

  async findByCode(code: string) {
    return this.roleRepository.findOne({ where: { code } });
  }

  async create(dto: any) {
    const role = this.roleRepository.create(dto);
    return this.roleRepository.save(role);
  }

  async update(id: number, dto: any) {
    const role = await this.findOne(id);
    if (!role) {
      throw new Error(`Role ${id} not found`);
    }
    Object.assign(role, dto);
    return this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    if (!role) {
      throw new Error(`Role ${id} not found`);
    }
    return this.roleRepository.remove(role);
  }
}
