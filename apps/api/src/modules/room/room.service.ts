import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity';
import { CreateRoomDto, UpdateRoomDto, QueryRoomDto } from './dto/room.dto';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
  ) {}

  async findAll(query: QueryRoomDto) {
    const { page = 1, limit = 10, campusId, buildingId, floorId, keyword, roomType, usageType, status, withDeleted = false } = query;
    const queryBuilder = this.roomRepository.createQueryBuilder('room');

    if (withDeleted) {
      queryBuilder.withDeleted();
    }

    if (campusId) {
      queryBuilder.andWhere('room.campusId = :campusId', { campusId });
    }

    if (buildingId) {
      queryBuilder.andWhere('room.buildingId = :buildingId', { buildingId });
    }

    if (floorId) {
      queryBuilder.andWhere('room.floorId = :floorId', { floorId });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(room.roomNumber LIKE :keyword OR room.roomName LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (roomType) {
      queryBuilder.andWhere('room.roomType = :roomType', { roomType });
    }

    if (usageType) {
      queryBuilder.andWhere('room.usageType = :usageType', { usageType });
    }

    if (status) {
      queryBuilder.andWhere('room.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .orderBy('room.roomNumber', 'ASC')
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
    const queryBuilder = this.roomRepository.createQueryBuilder('room');
    if (withDeleted) {
      queryBuilder.withDeleted();
    }
    const room = await queryBuilder.where('room.id = :id', { id }).getOne();
    
    if (!room) {
      throw new NotFoundException(`房间 ${id} 不存在`);
    }
    return room;
  }

  async create(dto: CreateRoomDto) {
    const room = this.roomRepository.create(dto);
    return this.roomRepository.save(room);
  }

  async update(id: number, dto: UpdateRoomDto) {
    const room = await this.findOne(id);
    Object.assign(room, dto);
    return this.roomRepository.save(room);
  }

  async remove(id: number) {
    const room = await this.findOne(id);
    return this.roomRepository.softRemove(room);
  }

  async restore(id: number) {
    const room = await this.findOne(id, true);
    return this.roomRepository.recover(room);
  }

  async findByFloor(floorId: number) {
    return this.roomRepository.find({
      where: { floorId },
      order: { roomNumber: 'ASC' },
    });
  }

  async findByBuilding(buildingId: number) {
    return this.roomRepository.find({
      where: { buildingId },
      order: { roomNumber: 'ASC' },
    });
  }

  async findByCampus(campusId: number) {
    return this.roomRepository.find({
      where: { campusId },
      order: { roomNumber: 'ASC' },
    });
  }
}
