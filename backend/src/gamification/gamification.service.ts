import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { LevelConfig } from '../entities/level-config.entity';
import { XpTransaction, XpTransactionSource } from '../entities/xp-transaction.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';

@Injectable()
export class GamificationService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Badge) private badgeRepo: Repository<Badge>,
    @InjectRepository(UserBadge) private userBadgeRepo: Repository<UserBadge>,
    @InjectRepository(UserProgress) private progressRepo: Repository<UserProgress>,
    @InjectRepository(LevelConfig) private levelConfigRepo: Repository<LevelConfig>,
    @InjectRepository(XpTransaction) private xpTransactionRepo: Repository<XpTransaction>,
    @InjectRepository(ExamAttempt) private examAttemptRepo: Repository<ExamAttempt>,
  ) {}

  async addXP(
    userId: number,
    amount: number,
    metadata?: {
      sourceType?: XpTransactionSource;
      lessonId?: number;
      quizAttemptId?: number;
      examAttemptId?: number;
      description?: string;
    },
  ): Promise<User> {
    if (amount <= 0) return this.userRepo.findOne({ where: { id: userId } });
    const user = await this.userRepo.findOne({ where: { id: userId } });
    user.xp += amount;
    user.level = await this.calculateLevel(user.xp);
    const saved = await this.userRepo.save(user);
    await this.xpTransactionRepo.save(
      this.xpTransactionRepo.create({
        userId,
        amount,
        balanceAfter: saved.xp,
        sourceType: metadata?.sourceType || 'system',
        lessonId: metadata?.lessonId,
        quizAttemptId: metadata?.quizAttemptId,
        examAttemptId: metadata?.examAttemptId,
        description: metadata?.description,
      }),
    );
    return saved;
  }

  async calculateLevel(xp: number): Promise<number> {
    const config = await this.levelConfigRepo.find({
      where: { minXp: LessThanOrEqual(xp) },
      order: { minXp: 'DESC', level: 'DESC' },
      take: 1,
    });
    if (config[0]) return config[0].level;

    const defaults = [
      { level: 6, minXp: 1400 },
      { level: 5, minXp: 900 },
      { level: 4, minXp: 500 },
      { level: 3, minXp: 250 },
      { level: 2, minXp: 100 },
      { level: 1, minXp: 0 },
    ];
    return defaults.find((item) => xp >= item.minXp)?.level || 1;
  }

  async checkAndAwardBadges(userId: number): Promise<Badge[]> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    const allBadges = await this.badgeRepo.find();
    const earnedIds = (await this.userBadgeRepo.find({ where: { userId } })).map((ub) => ub.badgeId);
    const progressList = await this.progressRepo.find({ where: { userId } });
    const examAttempts = await this.examAttemptRepo.find({ where: { userId } });
    const completedLessons = progressList.filter((p) => p.isCompleted).length;
    const completedQuizzes = progressList.filter((p) => p.quizCompleted).length;
    const perfectQuizzes = progressList.filter((p) => p.quizCompleted && p.quizScore === 100).length;
    const completedExams = examAttempts.filter((attempt) => attempt.isValid).length;
    const perfectExams = examAttempts.filter((attempt) => attempt.isValid && attempt.score === 100).length;
    const newBadges: Badge[] = [];

    for (const badge of allBadges) {
      if (earnedIds.includes(badge.id)) continue;
      let earned = false;
      switch (badge.conditionType) {
        case 'first_lesson':
          earned = completedLessons >= 1;
          break;
        case 'lessons_completed':
          earned = completedLessons >= badge.conditionValue;
          break;
        case 'quiz_perfect':
          earned = perfectQuizzes >= badge.conditionValue;
          break;
        case 'quizzes_completed':
          earned = completedQuizzes >= badge.conditionValue;
          break;
        case 'xp_milestone':
          earned = user.xp >= badge.conditionValue;
          break;
        case 'exams_completed':
          earned = completedExams >= badge.conditionValue;
          break;
        case 'exam_perfect':
          earned = perfectExams >= badge.conditionValue;
          break;
      }
      if (earned) {
        await this.userBadgeRepo.save({ userId, badgeId: badge.id });
        newBadges.push(badge);
      }
    }
    return newBadges;
  }

  async checkAndAwardBadgesForAllUsers(): Promise<number> {
    const users = await this.userRepo.find({ select: ['id'] });
    let awardedCount = 0;
    for (const user of users) {
      const newBadges = await this.checkAndAwardBadges(user.id);
      awardedCount += newBadges.length;
    }
    return awardedCount;
  }
}
