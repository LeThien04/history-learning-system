import { Controller, Get, Post, Param, Body, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QuizzesService } from './quizzes.service';

@Controller('quizzes')
@UseGuards(JwtAuthGuard)
export class QuizzesController {
  constructor(private quizzesService: QuizzesService) {}

  @Get(':lessonId/attempts')
  attempts(@Param('lessonId') lessonId: string, @Request() req) {
    return this.quizzesService.getAttempts(+lessonId, req.user.id);
  }

  @Post(':lessonId/submit')
  submit(
    @Param('lessonId') lessonId: string,
    @Request() req,
    @Body() body: { answers: { questionId: number; answerId: number }[] },
  ) {
    return this.quizzesService.submit(+lessonId, req.user.id, body.answers);
  }
}
