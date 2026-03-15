import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: '全局搜索' })
  async search(
    @Query('q') query: string,
    @Query('type') type?: 'room' | 'asset',
  ) {
    if (type === 'room') {
      return { rooms: await this.searchService.searchRooms(query) };
    } else if (type === 'asset') {
      return { assets: await this.searchService.searchAssets(query) };
    } else {
      return this.searchService.globalSearch(query);
    }
  }
}
