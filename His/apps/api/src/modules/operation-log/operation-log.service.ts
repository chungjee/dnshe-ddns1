import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OperationLog } from './entities/operation-log.entity';
import { CreateOperationLogDto, QueryOperationLogDto } from './dto/operation-log.dto';

@Injectable()
export class OperationLogService {
  constructor(
    @InjectRepository(OperationLog)
    private operationLogRepository: Repository<OperationLog>,
  ) {}

  async create(createOperationLogDto: CreateOperationLogDto): Promise<OperationLog> {
    const log = this.operationLogRepository.create(createOperationLogDto);
    return this.operationLogRepository.save(log);
  }

  async findAll(query: QueryOperationLogDto) {
    const { page = 1, limit = 10, userId, resource, action, startDate, endDate } = query;
    
    const queryBuilder = this.operationLogRepository
      .createQueryBuilder('operationLog')
      .orderBy('operationLog.createdAt', 'DESC');

    if (userId) {
      queryBuilder.andWhere('operationLog.user_id = :userId', { userId });
    }

    if (resource) {
      queryBuilder.andWhere('operationLog.resource = :resource', { resource });
    }

    if (action) {
      queryBuilder.andWhere('operationLog.action = :action', { action });
    }

    if (startDate) {
      queryBuilder.andWhere('operationLog.created_at >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('operationLog.created_at <= :endDate', { endDate });
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findByUser(userId: number, limit = 10): Promise<OperationLog[]> {
    return this.operationLogRepository
      .createQueryBuilder('operationLog')
      .where('operationLog.user_id = :userId', { userId })
      .orderBy('operationLog.created_at', 'DESC')
      .limit(limit)
      .getMany();
  }
}
