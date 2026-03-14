import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Repair } from './entities/repair.entity';

@Injectable()
export class RepairService {
  constructor(
    @InjectRepository(Repair)
    private repairRepository: Repository<Repair>,
  ) {}

  async findAll(query: any) {
    const { page = 1, limit = 10, status, priority, category } = query;
    const queryBuilder = this.repairRepository.createQueryBuilder('repair');

    if (status) {
      queryBuilder.andWhere('repair.status = :status', { status });
    }
    if (priority) {
      queryBuilder.andWhere('repair.priority = :priority', { priority });
    }
    if (category) {
      queryBuilder.andWhere('repair.category = :category', { category });
    }

    const [data, total] = await queryBuilder
      .leftJoinAndSelect('repair.room', 'room')
      .leftJoinAndSelect('repair.reporter', 'reporter')
      .leftJoinAndSelect('repair.assignee', 'assignee')
      .orderBy('repair.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    return this.repairRepository.findOne({
      where: { id },
      relations: ['room', 'reporter', 'assignee'],
    });
  }

  async create(dto: any) {
    const repair = this.repairRepository.create(dto);
    return this.repairRepository.save(repair);
  }

  async update(id: number, dto: any) {
    const repair = await this.findOne(id);
    if (!repair) {
      throw new Error(`Repair ${id} not found`);
    }
    Object.assign(repair, dto);
    return this.repairRepository.save(repair);
  }

  async remove(id: number) {
    const repair = await this.findOne(id);
    if (!repair) {
      throw new Error(`Repair ${id} not found`);
    }
    return this.repairRepository.remove(repair);
  }

  async assign(id: number, assignedTo: number) {
    const repair = await this.findOne(id);
    if (!repair) {
      throw new Error(`Repair ${id} not found`);
    }
    repair.assignedTo = assignedTo;
    repair.assignedAt = new Date();
    repair.status = 'assigned';
    return this.repairRepository.save(repair);
  }

  async complete(id: number, resolution: string) {
    const repair = await this.findOne(id);
    if (!repair) {
      throw new Error(`Repair ${id} not found`);
    }
    repair.resolution = resolution;
    repair.completedAt = new Date();
    repair.status = 'completed';
    return this.repairRepository.save(repair);
  }
}
