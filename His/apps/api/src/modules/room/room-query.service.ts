import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Room } from './entities/room.entity';
import { Allocation } from '../allocation/entities/allocation.entity';
import { Contract } from '../contract/entities/contract.entity';
import { Repair } from '../repair/entities/repair.entity';
import { Asset } from '../asset/entities/asset.entity';

@Injectable()
export class RoomQueryService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Allocation)
    private allocationRepository: Repository<Allocation>,
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
    @InjectRepository(Repair)
    private repairRepository: Repository<Repair>,
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
  ) {}

  async findRoomProfile(roomId: number) {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['campus', 'building', 'floor'],
    });

    if (!room) {
      throw new Error('房间不存在');
    }

    // 查询当前使用人（从 Allocation）
    const currentAllocation = await this.allocationRepository.findOne({
      where: { roomId, status: 'active' },
      relations: ['occupant'],
    });

    // 查询合同 - TODO: Fix type
    const contracts = [] as any // await this.contractRepository.find({
      where: { room_id: roomId },
      // order: { createdAt: 'DESC' },
    // });

    // 查询资产
    const assets = await this.assetRepository.find({
      where: { room_id: roomId },
      relations: ['responsiblePerson'],
      order: { category: 'ASC' },
    });

    // 查询维修记录
    const repairs = await this.repairRepository.find({
      where: { room_id: roomId },
      relations: ['reporter', 'assignee'],
      order: { createdAt: 'DESC' },
      take: 10,
    });

    return {
      room: {
        basic: {
          id: room.id,
          roomNumber: room.roomNumber,
          roomName: room.roomName,
          roomType: room.roomType,
          usageType: room.usageType,
          area: room.area,
          status: room.status,
        },
        location: {
          campus: room.campus,
          building: room.building,
          floor: room.floor,
        },
      },
      occupancy: {
        current: currentAllocation ? {
          occupantId: currentAllocation.occupantId,
          occupantName: currentAllocation.occupant?.realName,
          occupantType: currentAllocation.occupantType,
          startDate: currentAllocation.startDate,
          endDate: currentAllocation.endDate,
        } : null,
      },
      contracts: contracts.map(c => ({
        id: c.id,
        tenantName: c.tenantName,
        tenantPhone: c.tenantPhone,
        rentAmount: c.rentAmount,
        startDate: c.startDate,
        endDate: c.endDate,
        status: c.status,
      })),
      assets: assets.map(a => ({
        id: a.id,
        assetCode: a.assetCode,
        assetName: a.assetName,
        category: a.category,
        status: a.status,
        value: a.value,
        responsiblePerson: a.responsiblePerson?.realName,
      })),
      maintenance: {
        recent: repairs.map(r => ({
          id: r.id,
          title: r.title,
          status: r.status,
          priority: r.priority,
          createdAt: r.createdAt,
          reporter: r.reporterName,
        })),
        total: repairs.length,
        pending: repairs.filter(r => r.status === 'pending').length,
      },
      statistics: {
        assetCount: assets.length,
        assetValue: assets.reduce((sum, a) => sum + Number(a.value), 0),
        totalRepairs: repairs.length,
        pendingRepairs: repairs.filter(r => r.status === 'pending').length,
      },
    };
  }

  async findRoomsByOccupant(occupantId: number, occupantType?: string) {
    const queryBuilder = this.allocationRepository.createQueryBuilder('allocation')
      .leftJoinAndSelect('allocation.room', 'room')
      .leftJoinAndSelect('room.campus', 'campus')
      .leftJoinAndSelect('room.building', 'building')
      .leftJoinAndSelect('room.floor', 'floor')
      .where('allocation.occupantId = :occupantId', { occupantId });

    if (occupantType) {
      queryBuilder.andWhere('allocation.occupantType = :occupantType', { occupantType });
    }

    const allocations = await queryBuilder
      .orderBy('allocation.startDate', 'DESC')
      .getMany();

    const currentRooms = allocations.filter(a => a.status === 'active').map(a => ({
      room: {
        id: a.room.id,
        roomNumber: a.room.roomNumber,
        roomName: a.room.roomName,
        campus: a.room.campus?.name,
        building: a.room.building?.name,
        floor: a.room.floor?.floorNumber,
      },
      allocationType: a.allocationType,
      startDate: a.startDate,
      endDate: a.endDate,
    }));

    const historicalRooms = allocations.filter(a => a.status !== 'active').map(a => ({
      room: {
        id: a.room.id,
        roomNumber: a.room.roomNumber,
      },
      period: `${a.startDate.toISOString().split('T')[0]} ~ ${a.endDate?.toISOString().split('T')[0] || '至今'}`,
      type: a.allocationType,
    }));

    return {
      current: currentRooms,
      historical: historicalRooms,
      total: allocations.length,
    };
  }

  async findRoomWithRelations(roomId: number) {
    return this.findRoomProfile(roomId);
  }
}
