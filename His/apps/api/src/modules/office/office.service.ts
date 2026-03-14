import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Office } from './entities/office.entity';
import { CreateOfficeDto, UpdateOfficeDto, QueryOfficeDto } from './dto/office.dto';

@Injectable()
export class OfficeService {
  constructor(
    @InjectRepository(Office)
    private officeRepository: Repository<Office>,
  ) {}

  async findAll(query: QueryOfficeDto) {
    const { page = 1, limit = 10, roomId, departmentId, areaVerified, withDeleted = false } = query;
    const queryBuilder = this.officeRepository.createQueryBuilder('office');

    if (withDeleted) {
      queryBuilder.withDeleted();
    }

    if (roomId) {
      queryBuilder.andWhere('office.roomId = :roomId', { roomId });
    }

    if (departmentId) {
      queryBuilder.andWhere('office.departmentId = :departmentId', { departmentId });
    }

    if (areaVerified !== undefined) {
      queryBuilder.andWhere('office.areaVerified = :areaVerified', { areaVerified });
    }

    queryBuilder.leftJoinAndSelect('office.room', 'room');

    const [data, total] = await queryBuilder
      .orderBy('office.createdAt', 'DESC')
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
    const queryBuilder = this.officeRepository.createQueryBuilder('office');
    if (withDeleted) {
      queryBuilder.withDeleted();
    }
    queryBuilder.leftJoinAndSelect('office.room', 'room');
    const office = await queryBuilder.where('office.id = :id', { id }).getOne();
    
    if (!office) {
      throw new NotFoundException(`办公用房 ${id} 不存在`);
    }
    return office;
  }

  async create(dto: CreateOfficeDto) {
    const office = this.officeRepository.create(dto);
    return this.officeRepository.save(office);
  }

  async update(id: number, dto: UpdateOfficeDto) {
    const office = await this.findOne(id);
    Object.assign(office, dto);
    return this.officeRepository.save(office);
  }

  async remove(id: number) {
    const office = await this.findOne(id);
    return this.officeRepository.softRemove(office);
  }

  async restore(id: number) {
    const office = await this.findOne(id, true);
    return this.officeRepository.recover(office);
  }
}
