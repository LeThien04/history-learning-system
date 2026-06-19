import { Body, Controller, Delete, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { ExamsService } from './exams.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class ExamsController {
  constructor(private examsService: ExamsService) {}

  @Get('exams')
  list() {
    return this.examsService.listActive();
  }

  @Get('exams/:id')
  get(@Param('id') id: string) {
    return this.examsService.getForTaking(+id);
  }

  @Get('exams/:id/attempts')
  attempts(@Param('id') id: string, @Request() req: any) {
    return this.examsService.getUserAttempts(+id, req.user.id);
  }

  @Get('exam-attempts/:id')
  attemptDetail(@Param('id') id: string, @Request() req: any) {
    return this.examsService.getUserAttemptDetail(+id, req.user.id);
  }

  @Post('exams/:id/submit')
  submit(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.examsService.submit(+id, req.user.id, body.answers || [], Number(body.durationSeconds || 0));
  }

  @Get('admin/exams')
  @UseGuards(AdminGuard)
  adminList() {
    return this.examsService.adminList();
  }

  @Post('admin/exams')
  @UseGuards(AdminGuard)
  createExam(@Body() body: any) {
    return this.examsService.createExam(body);
  }

  @Put('admin/exams/:id')
  @UseGuards(AdminGuard)
  updateExam(@Param('id') id: string, @Body() body: any) {
    return this.examsService.updateExam(+id, body);
  }

  @Delete('admin/exams/:id')
  @UseGuards(AdminGuard)
  deleteExam(@Param('id') id: string) {
    return this.examsService.deleteExam(+id);
  }

  @Get('admin/exams/:id/questions')
  @UseGuards(AdminGuard)
  questions(@Param('id') id: string) {
    return this.examsService.getQuestions(+id);
  }

  @Post('admin/exams/:id/questions')
  @UseGuards(AdminGuard)
  createQuestion(@Param('id') id: string, @Body() body: any) {
    return this.examsService.createQuestion(+id, body);
  }

  @Post('admin/exams/:id/import-questions')
  @UseGuards(AdminGuard)
  importQuestions(@Param('id') id: string, @Body() body: any) {
    return this.examsService.importQuestions(+id, body.questionIds || []);
  }

  @Delete('admin/exam-questions/:id')
  @UseGuards(AdminGuard)
  deleteQuestion(@Param('id') id: string) {
    return this.examsService.deleteQuestion(+id);
  }

  @Get('admin/exams/:id/attempts')
  @UseGuards(AdminGuard)
  adminAttempts(@Param('id') id: string) {
    return this.examsService.getAdminAttempts(+id);
  }

  @Get('admin/exam-attempts/:id')
  @UseGuards(AdminGuard)
  adminAttemptDetail(@Param('id') id: string) {
    return this.examsService.getAdminAttemptDetail(+id);
  }
}
