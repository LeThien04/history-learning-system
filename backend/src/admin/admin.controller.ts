import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('stats') getStats() {
    return this.adminService.getStats();
  }
  @Get('users') getUsers() {
    return this.adminService.getUsers();
  }
  @Get('user-progress') getUserProgress() {
    return this.adminService.getUserLearningProgress();
  }
  @Get('xp-history') getXpHistory() {
    return this.adminService.getXpHistory();
  }
  @Get('badges') getBadges() {
    return this.adminService.getBadges();
  }
  @Post('badges') createBadge(@Body() body: any) {
    return this.adminService.createBadge(body);
  }
  @Put('badges/:id') updateBadge(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateBadge(+id, body);
  }
  @Delete('badges/:id') deleteBadge(@Param('id') id: string) {
    return this.adminService.deleteBadge(+id);
  }
  @Post('users') createUser(@Body() body: any) {
    return this.adminService.createUser(body);
  }
  @Put('users/:id') updateUser(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateUser(+id, body);
  }
  @Delete('users/:id') deleteUser(@Param('id') id: string, @Request() req: any) {
    return this.adminService.deleteUser(+id, req.user.id);
  }
  @Get('lessons') getLessons() {
    return this.adminService.getLessons();
  }
  @Post('lessons') createLesson(@Body() body: any) {
    return this.adminService.createLesson(body);
  }
  @Put('lessons/:id') updateLesson(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateLesson(+id, body);
  }
  @Delete('lessons/:id') deleteLesson(@Param('id') id: string) {
    return this.adminService.deleteLesson(+id);
  }
  @Get('lessons/:id/questions') getQuestions(@Param('id') id: string) {
    return this.adminService.getQuestions(+id);
  }
  @Get('lessons/:id/quiz-attempts') getQuizAttempts(@Param('id') id: string) {
    return this.adminService.getQuizAttempts(+id);
  }
  @Get('chunks/stats') getChunkStats() {
    return this.adminService.getChunkStats();
  }
  @Post('chunks/rebuild') rebuildAllChunks() {
    return this.adminService.rebuildChunks();
  }
  @Post('chunks/rebuild/:id') rebuildLessonChunks(@Param('id') id: string) {
    return this.adminService.rebuildChunks(+id);
  }

  @Post('lessons/:id/generate-questions') generateQuestions(
    @Param('id') id: string,
    @Body() body: { count?: number; additionalText?: string; urls?: string[] },
  ) {
    return this.adminService.generateQuestions(+id, body.count ?? 5, body.additionalText, body.urls);
  }
  @Post('questions') createQuestion(@Body() body: any) {
    return this.adminService.createQuestion(body);
  }
  @Put('questions/:id') updateQuestion(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateQuestion(+id, body);
  }
  @Delete('questions/:id') deleteQuestion(@Param('id') id: string) {
    return this.adminService.deleteQuestion(+id);
  }
  @Get('topics') getTopics() {
    return this.adminService.getTopics();
  }
  @Get('levels') getLevels() {
    return this.adminService.getLevelConfigs();
  }
  @Post('levels') createLevel(@Body() body: any) {
    return this.adminService.createLevelConfig(body);
  }
  @Put('levels/:id') updateLevel(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateLevelConfig(+id, body);
  }
  @Delete('levels/:id') deleteLevel(@Param('id') id: string) {
    return this.adminService.deleteLevelConfig(+id);
  }
}
