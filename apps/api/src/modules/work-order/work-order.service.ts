import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkOrder } from './entities/work-order.entity';

@Injectable()
export class WorkOrderService {
  constructor(
    @InjectRepository(WorkOrder)
    private workOrderRepository: Repository<WorkOrder>,
  ) {}

  async findAll(query: any) {
    const { page = 1, limit = 10, status, priority } = query;
    const queryBuilder = this.workOrderRepository.createQueryBuilder('workOrder');

    if (status) {
      queryBuilder.andWhere('workOrder.status = :status', { status });
    }
    if (priority) {
      queryBuilder.andWhere('workOrder.priority = :priority', { priority });
    }

    const [data, total] = await queryBuilder
      .orderBy('workOrder.createdAt', 'DESC')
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
    return this.workOrderRepository.findOne({ where: { id } });
  }

  async create(dto: any) {
    const workOrder = this.workOrderRepository.create(dto);
    return this.workOrderRepository.save(workOrder);
  }

  async update(id: number, dto: any) {
    const workOrder = await this.findOne(id);
    if (!workOrder) {
      throw new Error(`Work order ${id} not found`);
    }
    Object.assign(workOrder, dto);
    return this.workOrderRepository.save(workOrder);
  }

  async remove(id: number) {
    const workOrder = await this.findOne(id);
    if (!workOrder) {
      throw new Error(`Work order ${id} not found`);
    }
    return this.workOrderRepository.remove(workOrder);
  }
}
