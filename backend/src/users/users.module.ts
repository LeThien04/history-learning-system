import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from '../entities/user.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { QuizAttempt } from '../entities/quiz-attempt.entity';
import { XpTransaction } from '../entities/xp-transaction.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserProgress, UserBadge, QuizAttempt, XpTransaction, ExamAttempt])],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
