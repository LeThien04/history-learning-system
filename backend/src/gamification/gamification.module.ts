import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GamificationService } from './gamification.service';
import { User } from '../entities/user.entity';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { LevelConfig } from '../entities/level-config.entity';
import { XpTransaction } from '../entities/xp-transaction.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Badge, UserBadge, UserProgress, LevelConfig, XpTransaction, ExamAttempt])],
  providers: [GamificationService],
  exports: [GamificationService],
})
export class GamificationModule {}
