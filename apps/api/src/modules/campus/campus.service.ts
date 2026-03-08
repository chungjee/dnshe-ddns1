import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campus } from './entities/campus.entity';
import { CreateCampusDto, UpdateCampusDto, QueryCampusDto } from './dto/campus.dto';

@Injectable()
export class CampusService {
  constructor(
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
  ) {}

  async findAll(query: QueryCampusDto) {
    const { page = 1, limit = 10, keyword, code } = query;
    const queryBuilder = this.campusRepository.createQueryBuilder('campus');

    if (keyword) {
      queryBuilder.andWhere(
        '(campus.name LIKE :keyword OR campus.code LIKE :keyword OR campus.address LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (code) {
      queryBuilder.andWhere('campus.code = :code', { code });
    }

    const [data, total] = await queryBuilder
      .orderBy('campus.createdAt', 'DESC')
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
    const campus = await this.campusRepository.findOne({ where: { id } });
    if (!campus) {
      throw new NotFoundException(`校区 ${id} 不存在`);
    }
    return campus;
  }

  async create(dto: CreateCampusDto) {
    const campus = this.campusRepository.create(dto);
    return this.campusRepository.save(campus);
  }

  async update(id: number, dto: UpdateCampusDto) {
    const campus = await this.findOne(id);
    Object.assign(campus, dto);
    return this.campusRepository.save(campus);
  }

  async remove(id: number) {
    const campus = await this.findOne(id);
    return this.campusRepository.remove(campus);
  }
}
