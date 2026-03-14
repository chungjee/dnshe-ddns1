import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './entities/contract.entity';
import { CreateContractDto, UpdateContractDto, QueryContractDto } from './dto/contract.dto';

@Injectable()
export class ContractService {
  constructor(
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
  ) {}

  async findAll(query: QueryContractDto) {
    const { page = 1, limit = 10, roomId, tenantName, tenantPhone, status, withDeleted = false } = query;
    const queryBuilder = this.contractRepository.createQueryBuilder('contract');

    if (withDeleted) {
      queryBuilder.withDeleted();
    }

    queryBuilder.leftJoinAndSelect('contract.room', 'room');

    if (roomId) {
      queryBuilder.andWhere('contract.roomId = :roomId', { roomId });
    }

    if (tenantName) {
      queryBuilder.andWhere('contract.tenantName LIKE :tenantName', { tenantName: `%${tenantName}%` });
    }

    if (tenantPhone) {
      queryBuilder.andWhere('contract.tenantPhone = :tenantPhone', { tenantPhone });
    }

    if (status) {
      queryBuilder.andWhere('contract.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .orderBy('contract.createdAt', 'DESC')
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

  async findOne(id: number, withDeleted = false) {
    const queryBuilder = this.contractRepository.createQueryBuilder('contract');
    if (withDeleted) {
      queryBuilder.withDeleted();
    }
    const contract = await queryBuilder
      .leftJoinAndSelect('contract.room', 'room')
      .where('contract.id = :id', { id })
      .getOne();

    if (!contract) {
      throw new NotFoundException(`合同 ${id} 不存在`);
    }
    return contract;
  }

  async create(dto: CreateContractDto) {
    const contract = this.contractRepository.create(dto);
    return this.contractRepository.save(contract);
  }

  async update(id: number, dto: UpdateContractDto) {
    const contract = await this.findOne(id);
    Object.assign(contract, dto);
    return this.contractRepository.save(contract);
  }

  async remove(id: number) {
    const contract = await this.findOne(id);
    return this.contractRepository.softRemove(contract);
  }

  async restore(id: number) {
    const contract = await this.findOne(id, true);
    return this.contractRepository.recover(contract);
  }

  async findByRoom(roomId: number) {
    return this.contractRepository.find({
      where: { roomId },
      order: { createdAt: 'DESC' },
      relations: ['room'],
    });
  }
}
