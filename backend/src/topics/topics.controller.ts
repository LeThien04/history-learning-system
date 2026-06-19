import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TopicsService } from './topics.service';

@Controller('topics')
@UseGuards(JwtAuthGuard)
export class TopicsController {
  constructor(private topicsService: TopicsService) {}

  @Get()
  findAll() { return this.topicsService.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.topicsService.findOne(+id); }
}
