import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from './entities/file-upload.entity';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class FileUploadService {
  constructor(
    @InjectRepository(FileUpload)
    private fileUploadRepository: Repository<FileUpload>,
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    uploadedBy: number,
    fileType?: string,
  ) {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    const dateDir = new Date().toISOString().split('T')[0];
    const targetDir = path.join(uploadPath, dateDir);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const ext = path.extname(file.originalname);
    const storedName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    const filePath = path.join(targetDir, storedName);

    fs.writeFileSync(filePath, file.buffer);

    const fileUpload = this.fileUploadRepository.create({
      originalName: file.originalname,
      storedName,
      filePath: `/uploads/${dateDir}/${storedName}`,
      fileSize: file.size,
      mimeType: file.mimetype,
      uploadedBy,
      fileType,
    });

    return this.fileUploadRepository.save(fileUpload);
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, fileType } = query;
    const queryBuilder = this.fileUploadRepository.createQueryBuilder('fileUpload');

    if (fileType) {
      queryBuilder.andWhere('fileUpload.fileType = :fileType', { fileType });
    }

    const [data, total] = await queryBuilder
      .leftJoinAndSelect('fileUpload.uploader', 'uploader')
      .orderBy('fileUpload.createdAt', 'DESC')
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
    return this.fileUploadRepository.findOne({
      where: { id },
      relations: ['uploader'],
    });
  }

  async remove(id: number) {
    const fileUpload = await this.findOne(id);
    if (!fileUpload) {
      throw new Error(`File upload ${id} not found`);
    }

    const fullPath = path.join(process.cwd(), fileUpload.filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    return this.fileUploadRepository.remove(fileUpload);
  }
}
