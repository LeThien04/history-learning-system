import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { Lesson } from '../entities/lesson.entity';
import { Topic } from '../entities/topic.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { User } from '../entities/user.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { Badge } from '../entities/badge.entity';
import { LevelConfig } from '../entities/level-config.entity';
import { QuizAttempt } from '../entities/quiz-attempt.entity';
import { XpTransaction } from '../entities/xp-transaction.entity';
import { Exam } from '../entities/exam.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { GamificationModule } from '../gamification/gamification.module';

@Module({
  imports: [TypeOrmModule.forFeature([Lesson, Topic, Quiz, Question, Answer, User, UserProgress, UserBadge, Badge, LevelConfig, QuizAttempt, XpTransaction, Exam, ExamAttempt, LessonChunk]), GamificationModule],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
