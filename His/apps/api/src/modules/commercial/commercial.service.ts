import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Commercial } from './entities/commercial.entity';
import { CreateCommercialDto, UpdateCommercialDto } from './dto/commercial.dto';

@Injectable()
export class CommercialService {
  constructor(
    @InjectRepository(Commercial)
    private commercialRepository: Repository<Commercial>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const queryBuilder = this.commercialRepository
      .createQueryBuilder('commercial')
      .leftJoinAndSelect('commercial.room', 'room');

    if (filters?.roomId) {
      queryBuilder.andWhere('commercial.room_id = :roomId', { roomId: filters.roomId });
    }

    if (filters?.status) {
      queryBuilder.andWhere('commercial.status = :status', { status: filters.status });
    }

    if (filters?.keyword) {
      queryBuilder.andWhere(
        '(room.room_number LIKE :keyword OR commercial.tenant_name LIKE :keyword)',
        { keyword: `%${filters.keyword}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('commercial.createdAt', 'DESC')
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
    const commercial = await this.commercialRepository
      .createQueryBuilder('commercial')
      .leftJoinAndSelect('commercial.room', 'room')
      .where('commercial.id = :id', { id })
      .getOne();

    if (!commercial) {
      throw new NotFoundException(`商业用房 ${id} 不存在`);
    }
    return commercial;
  }

  async create(createCommercialDto: CreateCommercialDto) {
    const commercial = this.commercialRepository.create();
    commercial.roomId = createCommercialDto.roomId;
    commercial.tenantName = createCommercialDto.tenantName;
    commercial.tenantContact = createCommercialDto.tenantContact;
    commercial.tenantPhone = createCommercialDto.tenantPhone;
    commercial.rentAmount = createCommercialDto.rentAmount || 0;
    commercial.rentFrequency = createCommercialDto.rentFrequency || 'monthly';
    commercial.depositAmount = createCommercialDto.depositAmount || 0;
    commercial.status = createCommercialDto.status as 'available' | 'rented' | 'maintenance';
    if (createCommercialDto.startDate) {
      commercial.startDate = new Date(createCommercialDto.startDate);
    }
    if (createCommercialDto.endDate) {
      commercial.endDate = new Date(createCommercialDto.endDate);
    }
    return this.commercialRepository.save(commercial);
  }

  async update(id: number, updateCommercialDto: UpdateCommercialDto) {
    const commercial = await this.findOne(id);
    Object.assign(commercial, updateCommercialDto);
    if (updateCommercialDto.startDate) {
      commercial.startDate = new Date(updateCommercialDto.startDate);
    }
    if (updateCommercialDto.endDate) {
      commercial.endDate = new Date(updateCommercialDto.endDate);
    }
    return this.commercialRepository.save(commercial);
  }

  async remove(id: number) {
    const commercial = await this.findOne(id);
    return this.commercialRepository.remove(commercial);
  }
}
