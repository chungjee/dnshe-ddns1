import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Building } from './entities/building.entity';
import { CreateBuildingDto, UpdateBuildingDto, QueryBuildingDto } from './dto/building.dto';

@Injectable()
export class BuildingService {
  constructor(
    @InjectRepository(Building)
    private buildingRepository: Repository<Building>,
  ) {}

  async findAll(query: QueryBuildingDto) {
    const { page = 1, limit = 10, campusId, keyword, buildingType } = query;
    const queryBuilder = this.buildingRepository.createQueryBuilder('building');

    if (campusId) {
      queryBuilder.andWhere('building.campusId = :campusId', { campusId });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(building.name LIKE :keyword OR building.code LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (buildingType) {
      queryBuilder.andWhere('building.buildingType = :buildingType', { buildingType });
    }

    const [data, total] = await queryBuilder
      .orderBy('building.createdAt', 'DESC')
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
    const building = await this.buildingRepository.findOne({ where: { id } });
    if (!building) {
      throw new NotFoundException(`楼栋 ${id} 不存在`);
    }
    return building;
  }

  async create(dto: CreateBuildingDto) {
    const building = this.buildingRepository.create(dto);
    return this.buildingRepository.save(building);
  }

  async update(id: number, dto: UpdateBuildingDto) {
    const building = await this.findOne(id);
    Object.assign(building, dto);
    return this.buildingRepository.save(building);
  }

  async remove(id: number) {
    const building = await this.findOne(id);
    return this.buildingRepository.remove(building);
  }

  async findByCampus(campusId: number) {
    return this.buildingRepository.find({
      where: { campusId },
      order: { createdAt: 'DESC' },
    });
  }
}
