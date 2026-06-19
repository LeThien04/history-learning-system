import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';
import { Exam } from '../entities/exam.entity';
import { ExamQuestion } from '../entities/exam-question.entity';
import { ExamAnswer } from '../entities/exam-answer.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';
import { ExamAttemptAnswer } from '../entities/exam-attempt-answer.entity';
import { Question } from '../entities/question.entity';
import { GamificationModule } from '../gamification/gamification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Exam, ExamQuestion, ExamAnswer, ExamAttempt, ExamAttemptAnswer, Question]),
    GamificationModule,
  ],
  providers: [ExamsService],
  controllers: [ExamsController],
})
export class ExamsModule {}
