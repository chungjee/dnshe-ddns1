import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Room } from '../room/entities/room.entity';
import { Asset } from '../asset/entities/asset.entity';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
  ) {}

  async searchRooms(query: string) {
    const rooms = await this.roomRepository.find({
      where: [
        { roomNumber: Like(`%${query}%`) },
        { roomName: Like(`%${query}%`) },
      ],
      relations: ['campus', 'building', 'floor'],
      take: 20,
    });

    return rooms.map(r => ({
      id: r.id,
      type: 'room',
      roomNumber: r.roomNumber,
      roomName: r.roomName,
      campus: r.campus?.name,
      building: r.building?.name,
      floor: r.floor?.floorNumber,
      status: r.status,
      matchType: r.roomNumber.includes(query) ? 'room_number' : 'room_name',
    }));
  }

  async searchAssets(query: string) {
    const assets = await this.assetRepository.find({
      where: [
        { assetCode: Like(`%${query}%`) },
        { assetName: Like(`%${query}%`) },
      ],
      relations: ['room'],
      take: 20,
    });

    return assets.map(a => ({
      id: a.id,
      type: 'asset',
      assetCode: a.assetCode,
      assetName: a.assetName,
      category: a.category,
      room: a.room?.roomNumber,
      building: a.room?.building?.name,
      matchType: a.assetCode.includes(query) ? 'asset_code' : 'asset_name',
    }));
  }

  async globalSearch(query: string) {
    const [rooms, assets] = await Promise.all([
      this.searchRooms(query),
      this.searchAssets(query),
    ]);

    return {
      rooms,
      assets,
      total: rooms.length + assets.length,
    };
  }
}
