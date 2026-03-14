import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dormitory } from './entities/dormitory.entity';
import { CreateDormitoryDto, UpdateDormitoryDto } from './dto/dormitory.dto';

@Injectable()
export class DormitoryService {
  constructor(
    @InjectRepository(Dormitory)
    private dormitoryRepository: Repository<Dormitory>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const queryBuilder = this.dormitoryRepository
      .createQueryBuilder('dormitory')
      .leftJoinAndSelect('dormitory.room', 'room');

    if (filters?.roomId) {
      queryBuilder.andWhere('dormitory.room_id = :roomId', { roomId: filters.roomId });
    }

    if (filters?.keyword) {
      queryBuilder.andWhere(
        '(room.room_number LIKE :keyword)',
        { keyword: `%${filters.keyword}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('dormitory.createdAt', 'DESC')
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
    const dormitory = await this.dormitoryRepository
      .createQueryBuilder('dormitory')
      .leftJoinAndSelect('dormitory.room', 'room')
      .where('dormitory.id = :id', { id })
      .getOne();

    if (!dormitory) {
      throw new NotFoundException(`宿舍 ${id} 不存在`);
    }
    return dormitory;
  }

  async create(createDormitoryDto: CreateDormitoryDto) {
    const dormitory = this.dormitoryRepository.create();
    dormitory.roomId = createDormitoryDto.roomId;
    dormitory.bedCount = createDormitoryDto.bedCount;
    dormitory.occupiedBeds = createDormitoryDto.occupiedBeds || 0;
    dormitory.genderLimit = createDormitoryDto.genderLimit as 'male' | 'female' | 'mixed' | undefined;
    dormitory.gradeLimit = createDormitoryDto.gradeLimit;
    return this.dormitoryRepository.save(dormitory);
  }

  async update(id: number, updateDormitoryDto: UpdateDormitoryDto) {
    const dormitory = await this.findOne(id);
    Object.assign(dormitory, updateDormitoryDto);
    return this.dormitoryRepository.save(dormitory);
  }

  async remove(id: number) {
    const dormitory = await this.findOne(id);
    return this.dormitoryRepository.remove(dormitory);
  }
}
