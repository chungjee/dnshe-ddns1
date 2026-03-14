import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Allocation } from './entities/allocation.entity';
import { CreateAllocationDto, UpdateAllocationDto } from './dto/allocation.dto';

@Injectable()
export class AllocationService {
  constructor(
    @InjectRepository(Allocation)
    private allocationRepository: Repository<Allocation>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const queryBuilder = this.allocationRepository.createQueryBuilder('allocation')
      .leftJoinAndSelect('allocation.room', 'room')
      .leftJoinAndSelect('allocation.occupant', 'occupant');

    if (filters?.roomId) {
      queryBuilder.andWhere('allocation.room_id = :roomId', { roomId: filters.roomId });
    }

    if (filters?.occupantId) {
      queryBuilder.andWhere('allocation.occupant_id = :occupantId', { occupantId: filters.occupantId });
    }

    if (filters?.occupantType) {
      queryBuilder.andWhere('allocation.occupant_type = :occupantType', { occupantType: filters.occupantType });
    }

    if (filters?.allocationType) {
      queryBuilder.andWhere('allocation.allocation_type = :allocationType', { allocationType: filters.allocationType });
    }

    if (filters?.status) {
      queryBuilder.andWhere('allocation.status = :status', { status: filters.status });
    }

    if (filters?.keyword) {
      queryBuilder.andWhere(
        '(allocatio.occupant_type LIKE :keyword OR room.room_number LIKE :keyword)',
        { keyword: `%${filters.keyword}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('allocation.created_at', 'DESC')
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
    const allocation = await this.allocationRepository
      .createQueryBuilder('allocation')
      .leftJoinAndSelect('allocation.room', 'room')
      .leftJoinAndSelect('allocation.occupant', 'occupant')
      .where('allocation.id = :id', { id })
      .getOne();

    if (!allocation) {
      throw new NotFoundException(`分配记录 ${id} 不存在`);
    }
    return allocation;
  }

  async create(createAllocationDto: CreateAllocationDto) {
    const allocation = this.allocationRepository.create(createAllocationDto);
    allocation.startDate = new Date(createAllocationDto.startDate);
    if (createAllocationDto.endDate) {
      allocation.endDate = new Date(createAllocationDto.endDate);
    }
    return this.allocationRepository.save(allocation);
  }

  async update(id: number, updateAllocationDto: UpdateAllocationDto) {
    const allocation = await this.findOne(id);
    
    if (updateAllocationDto.startDate) {
      allocation.startDate = new Date(updateAllocationDto.startDate);
    }
    
    if (updateAllocationDto.endDate) {
      allocation.endDate = new Date(updateAllocationDto.endDate);
    }

    Object.assign(allocation, {
      ...updateAllocationDto,
      startDate: allocation.startDate,
      endDate: allocation.endDate,
    });

    return this.allocationRepository.save(allocation);
  }

  async remove(id: number) {
    const allocation = await this.findOne(id);
    return this.allocationRepository.remove(allocation);
  }

  async findByRoom(roomId: number, status?: string) {
    const queryBuilder = this.allocationRepository
      .createQueryBuilder('allocation')
      .leftJoinAndSelect('allocation.occupant', 'occupant')
      .where('allocation.room_id = :roomId', { roomId });

    if (status) {
      queryBuilder.andWhere('allocation.status = :status', { status });
    }

    return queryBuilder.orderBy('allocation.created_at', 'DESC').getMany();
  }

  async findByOccupant(occupantId: number, status?: string) {
    const queryBuilder = this.allocationRepository
      .createQueryBuilder('allocation')
      .leftJoinAndSelect('allocation.room', 'room')
      .where('allocation.occupant_id = :occupantId', { occupantId });

    if (status) {
      queryBuilder.andWhere('allocation.status = :status', { status });
    }

    return queryBuilder.orderBy('allocation.created_at', 'DESC').getMany();
  }

  async updateStatus(id: number, status: 'active' | 'expired' | 'terminated') {
    const allocation = await this.findOne(id);
    allocation.status = status;
    return this.allocationRepository.save(allocation);
  }
}
