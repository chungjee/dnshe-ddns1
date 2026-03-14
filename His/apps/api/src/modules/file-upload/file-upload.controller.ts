import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileUploadService } from './file-upload.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';

@ApiTags('files')
@ApiBearerAuth()
@Controller('files')
export class FileUploadController {
  constructor(
    private fileUploadService: FileUploadService,
    private jwtService: JwtService,
  ) {}

  @Post()
  @ApiOperation({ summary: '上传文件' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('fileType') fileType: string,
    @Req() req: any,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const payload = this.jwtService.verify(token);
    
    return this.fileUploadService.uploadFile(file, payload.userId, fileType);
  }

  @Get()
  @ApiOperation({ summary: '获取文件列表' })
  async findAll(@Query() query: any) {
    return this.fileUploadService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取文件详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fileUploadService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除文件' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.fileUploadService.remove(id);
  }
}
