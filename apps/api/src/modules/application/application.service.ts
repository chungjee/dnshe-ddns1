import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Application } from './entities/application.entity';
import { CreateApplicationDto, UpdateApplicationDto, ReviewApplicationDto } from './dto/application.dto';

@Injectable()
export class ApplicationService {
  constructor(
    @InjectRepository(Application)
    private applicationRepository: Repository<Application>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const queryBuilder = this.applicationRepository.createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.reviewer', 'reviewer')
      .leftJoinAndSelect('application.appliedRoom', 'appliedRoom');

    if (filters?.withDeleted) {
      queryBuilder.withDeleted();
    }

    if (filters?.applicantId) {
      queryBuilder.andWhere('application.applicant_id = :applicantId', { applicantId: filters.applicantId });
    }

    if (filters?.applicantType) {
      queryBuilder.andWhere('application.applicant_type = :applicantType', { applicantType: filters.applicantType });
    }

    if (filters?.status) {
      queryBuilder.andWhere('application.status = :status', { status: filters.status });
    }

    if (filters?.keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('application.reason LIKE :keyword', { keyword: `%${filters.keyword}%` })
            .orWhere('application.room_type_wanted LIKE :keyword', { keyword: `%${filters.keyword}%` })
            .orWhere('applicant.real_name LIKE :keyword', { keyword: `%${filters.keyword}%` });
        }),
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('application.applied_at', 'DESC')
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
    const application = await this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.reviewer', 'reviewer')
      .leftJoinAndSelect('application.appliedRoom', 'appliedRoom')
      .where('application.id = :id', { id })
      .getOne();

    if (!application) {
      throw new NotFoundException(`申请 ${id} 不存在`);
    }
    return application;
  }

  async create(createApplicationDto: CreateApplicationDto) {
    const application = this.applicationRepository.create(createApplicationDto);
    application.appliedAt = new Date();
    return this.applicationRepository.save(application);
  }

  async update(id: number, updateApplicationDto: UpdateApplicationDto) {
    const application = await this.findOne(id);
    Object.assign(application, updateApplicationDto);
    return this.applicationRepository.save(application);
  }

  async review(id: number, reviewApplicationDto: ReviewApplicationDto) {
    const application = await this.findOne(id);
    
    if (application.status !== 'pending') {
      throw new BadRequestException('只能审核待处理的申请');
    }

    application.status = reviewApplicationDto.status;
    application.reviewedBy = reviewApplicationDto.reviewedBy;
    application.reviewedAt = new Date();

    if (reviewApplicationDto.appliedRoomId) {
      application.appliedRoomId = reviewApplicationDto.appliedRoomId;
    }

    return this.applicationRepository.save(application);
  }

  async remove(id: number) {
    const application = await this.findOne(id);
    return this.applicationRepository.remove(application);
  }

  async findByApplicant(applicantId: number, status?: string) {
    const queryBuilder = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.appliedRoom', 'appliedRoom')
      .where('application.applicant_id = :applicantId', { applicantId });

    if (status) {
      queryBuilder.andWhere('application.status = :status', { status });
    }

    return queryBuilder.orderBy('application.applied_at', 'DESC').getMany();
  }
}
