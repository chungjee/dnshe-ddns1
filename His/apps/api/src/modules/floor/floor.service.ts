import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Floor } from './entities/floor.entity';
import { CreateFloorDto, UpdateFloorDto, QueryFloorDto } from './dto/floor.dto';

@Injectable()
export class FloorService {
  constructor(
    @InjectRepository(Floor)
    private floorRepository: Repository<Floor>,
  ) {}

  async findAll(query: QueryFloorDto) {
    const { page = 1, limit = 10, buildingId } = query;
    const queryBuilder = this.floorRepository.createQueryBuilder('floor');

    if (buildingId) {
      queryBuilder.andWhere('floor.buildingId = :buildingId', { buildingId });
    }

    const [data, total] = await queryBuilder
      .orderBy('floor.floorNumber', 'ASC')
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
    const floor = await this.floorRepository.findOne({ where: { id } });
    if (!floor) {
      throw new NotFoundException(`楼层 ${id} 不存在`);
    }
    return floor;
  }

  async create(dto: CreateFloorDto) {
    const floor = this.floorRepository.create(dto);
    return this.floorRepository.save(floor);
  }

  async update(id: number, dto: UpdateFloorDto) {
    const floor = await this.findOne(id);
    Object.assign(floor, dto);
    return this.floorRepository.save(floor);
  }

  async remove(id: number) {
    const floor = await this.findOne(id);
    return this.floorRepository.remove(floor);
  }

  async findByBuilding(buildingId: number) {
    return this.floorRepository.find({
      where: { buildingId },
      order: { floorNumber: 'ASC' },
    });
  }
}
