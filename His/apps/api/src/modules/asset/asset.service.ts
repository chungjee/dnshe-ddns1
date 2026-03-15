import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { CreateAssetDto, UpdateAssetDto, QueryAssetDto } from './dto/asset.dto';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
  ) {}

  async findAll(query: QueryAssetDto) {
    const { page = 1, limit = 10, roomId, category, status, keyword } = query;
    
    const queryBuilder = this.assetRepository.createQueryBuilder('asset')
      .leftJoinAndSelect('asset.room', 'room')
      .leftJoinAndSelect('asset.responsiblePerson', 'responsiblePerson');

    if (roomId) {
      queryBuilder.andWhere('asset.room_id = :roomId', { roomId });
    }

    if (category) {
      queryBuilder.andWhere('asset.category = :category', { category });
    }

    if (status) {
      queryBuilder.andWhere('asset.status = :status', { status });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(asset.asset_name LIKE :keyword OR asset.asset_code LIKE :keyword OR room.room_number LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('asset.created_at', 'DESC')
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
    const asset = await this.assetRepository
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.room', 'room')
      .leftJoinAndSelect('asset.responsiblePerson', 'responsiblePerson')
      .where('asset.id = :id', { id })
      .getOne();

    if (!asset) {
      throw new NotFoundException(`资产 ${id} 不存在`);
    }
    return asset;
  }

  async findByRoom(roomId: number) {
    return this.assetRepository.find({
      where: { roomId },
      relations: ['responsiblePerson'],
      order: { category: 'ASC', assetName: 'ASC' },
    });
  }

  async findByCode(assetCode: string) {
    return this.assetRepository.findOne({
      where: { assetCode },
      relations: ['room'],
    });
  }

  async create(dto: CreateAssetDto) {
    const asset = this.assetRepository.create(dto);
    return this.assetRepository.save(asset);
  }

  async update(id: number, dto: UpdateAssetDto) {
    const asset = await this.findOne(id);
    Object.assign(asset, dto);
    return this.assetRepository.save(asset);
  }

  async remove(id: number) {
    const asset = await this.findOne(id);
    return this.assetRepository.remove(asset);
  }

  async getStatusStats() {
    const stats = await this.assetRepository
      .createQueryBuilder('asset')
      .select('asset.status', 'status')
      .addSelect('COUNT(asset.id)', 'count')
      .groupBy('asset.status')
      .getRawMany();
    
    return stats.reduce((acc, item) => {
      acc[item.status] = parseInt(item.count, 10);
      return acc;
    }, {});
  }

  async getCategoryStats() {
    const stats = await this.assetRepository
      .createQueryBuilder('asset')
      .select('asset.category', 'category')
      .addSelect('SUM(asset.value)', 'totalValue')
      .addSelect('COUNT(asset.id)', 'count')
      .groupBy('asset.category')
      .getRawMany();
    
    return stats;
  }
}
