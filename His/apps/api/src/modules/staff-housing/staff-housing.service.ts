import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StaffHousing } from './entities/staff-housing.entity';
import { CreateStaffHousingDto, UpdateStaffHousingDto } from './dto/staff-housing.dto';

@Injectable()
export class StaffHousingService {
  constructor(
    @InjectRepository(StaffHousing)
    private staffHousingRepository: Repository<StaffHousing>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const queryBuilder = this.staffHousingRepository
      .createQueryBuilder('staffHousing')
      .leftJoinAndSelect('staffHousing.room', 'room')
      .leftJoinAndSelect('staffHousing.employee', 'employee');

    if (filters?.roomId) {
      queryBuilder.andWhere('staffHousing.room_id = :roomId', { roomId: filters.roomId });
    }

    if (filters?.employeeId) {
      queryBuilder.andWhere('staffHousing.employee_id = :employeeId', { employeeId: filters.employeeId });
    }

    if (filters?.status) {
      queryBuilder.andWhere('staffHousing.status = :status', { status: filters.status });
    }

    if (filters?.keyword) {
      queryBuilder.andWhere(
        '(employee.real_name LIKE :keyword OR room.room_number LIKE :keyword)',
        { keyword: `%${filters.keyword}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('staffHousing.createdAt', 'DESC')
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
    const staffHousing = await this.staffHousingRepository
      .createQueryBuilder('staffHousing')
      .leftJoinAndSelect('staffHousing.room', 'room')
      .leftJoinAndSelect('staffHousing.employee', 'employee')
      .where('staffHousing.id = :id', { id })
      .getOne();

    if (!staffHousing) {
      throw new NotFoundException(`教职工住房分配 ${id} 不存在`);
    }
    return staffHousing;
  }

  async create(createStaffHousingDto: CreateStaffHousingDto) {
    const staffHousing = this.staffHousingRepository.create();
    staffHousing.roomId = createStaffHousingDto.roomId;
    staffHousing.employeeId = createStaffHousingDto.employeeId;
    staffHousing.housingType = createStaffHousingDto.housingType as 'transit' | 'welfare';
    staffHousing.rentStandard = createStaffHousingDto.rentStandard;
    staffHousing.startDate = new Date(createStaffHousingDto.startDate);
    staffHousing.endDate = new Date(createStaffHousingDto.endDate);
    staffHousing.status = createStaffHousingDto.status as 'active' | 'expired' | 'terminated';
    return this.staffHousingRepository.save(staffHousing);
  }

  async update(id: number, updateStaffHousingDto: UpdateStaffHousingDto) {
    const staffHousing = await this.findOne(id);

    if (updateStaffHousingDto.startDate) {
      staffHousing.startDate = new Date(updateStaffHousingDto.startDate);
    }

    if (updateStaffHousingDto.endDate) {
      staffHousing.endDate = new Date(updateStaffHousingDto.endDate);
    }

    Object.assign(staffHousing, updateStaffHousingDto);

    return this.staffHousingRepository.save(staffHousing);
  }

  async remove(id: number) {
    const staffHousing = await this.findOne(id);
    return this.staffHousingRepository.remove(staffHousing);
  }
}
