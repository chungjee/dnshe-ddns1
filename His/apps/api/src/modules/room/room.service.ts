import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity';
import { CreateRoomDto, UpdateRoomDto, QueryRoomDto } from './dto/room.dto';
import { RoomQueryService } from './room-query.service';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    private roomQueryService: RoomQueryService,
  ) {}

  async findAll(query: QueryRoomDto) {
    const { page = 1, limit = 10, campusId, buildingId, floorId, roomType, usageType } = query;
    const queryBuilder = this.roomRepository.createQueryBuilder('room')
      .leftJoinAndSelect('room.campus', 'campus')
      .leftJoinAndSelect('room.building', 'building')
      .leftJoinAndSelect('room.floor', 'floor');

    if (campusId) queryBuilder.andWhere('room.campus_id = :campusId', { campusId });
    if (buildingId) queryBuilder.andWhere('room.building_id = :buildingId', { buildingId });
    if (floorId) queryBuilder.andWhere('room.floor_id = :floorId', { floorId });
    if (roomType) queryBuilder.andWhere('room.room_type = :roomType', { roomType });
    if (usageType) queryBuilder.andWhere('room.usage_type = :usageType', { usageType });

    const [data, total] = await queryBuilder
      .orderBy('room.room_number', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    return this.roomRepository.findOne({
      where: { id },
      relations: ['campus', 'building', 'floor'],
    });
  }

  async findByBuilding(buildingId: number) {
    return this.roomRepository.find({
      where: { buildingId },
      relations: ['floor'],
      order: { room_number: 'ASC' },
    });
  }

  async findByFloor(floorId: number) {
    return this.roomRepository.find({
      where: { floorId },
      order: { room_number: 'ASC' },
    });
  }

  async findByCampus(campusId: number) {
    return this.roomRepository.find({
      where: { campusId },
      relations: ['building', 'floor'],
      order: { room_number: 'ASC' },
    });
  }

  async create(dto: CreateRoomDto) {
    const room = this.roomRepository.create(dto);
    return this.roomRepository.save(room);
  }

  async update(id: number, dto: UpdateRoomDto) {
    const room = await this.findOne(id);
    if (!room) throw new NotFoundException(`房间 ${id} 不存在`);
    Object.assign(room, dto);
    return this.roomRepository.save(room);
  }

  async remove(id: number) {
    const room = await this.findOne(id);
    if (!room) throw new NotFoundException(`房间 ${id} 不存在`);
    return this.roomRepository.remove(room);
  }

  // 委托给 RoomQueryService
  async findRoomProfile(roomId: number) {
    return this.roomQueryService.findRoomProfile(roomId);
  }

  async findRoomOccupants(roomId: number) {
    // TODO: 实现使用人历史查询
    return { historical: [] };
  }
}
