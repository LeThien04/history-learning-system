import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatbotService } from './chatbot.service';
import { ChatbotController } from './chatbot.controller';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { Lesson } from '../entities/lesson.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LessonChunk, Lesson])],
  providers: [ChatbotService],
  controllers: [ChatbotController],
})
export class ChatbotModule {}
