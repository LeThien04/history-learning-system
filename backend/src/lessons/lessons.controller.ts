import { Controller, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LessonsService } from './lessons.service';

@Controller('lessons')
@UseGuards(JwtAuthGuard)
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @Get()
  findAll(@Request() req) { return this.lessonsService.findAll(req.user?.id); }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) { return this.lessonsService.findOne(+id, req.user?.id); }

  @Get(':id/quiz')
  getQuiz(@Param('id') id: string, @Query('count') count?: string) { return this.lessonsService.getQuiz(+id, count ? +count : undefined); }

  @Post(':id/complete')
  complete(@Param('id') id: string, @Request() req) { return this.lessonsService.complete(+id, req.user.id); }
}
