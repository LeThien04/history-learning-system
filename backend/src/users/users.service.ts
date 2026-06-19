import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { QuizAttempt } from '../entities/quiz-attempt.entity';
import { XpTransaction } from '../entities/xp-transaction.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(UserProgress) private progressRepo: Repository<UserProgress>,
    @InjectRepository(UserBadge) private userBadgeRepo: Repository<UserBadge>,
    @InjectRepository(QuizAttempt) private attemptRepo: Repository<QuizAttempt>,
    @InjectRepository(XpTransaction) private xpTransactionRepo: Repository<XpTransaction>,
    @InjectRepository(ExamAttempt) private examAttemptRepo: Repository<ExamAttempt>,
  ) {}

  findOne(id: number) {
    return this.userRepo.findOne({ where: { id } });
  }

  async getProgress(userId: number) {
    const progress = await this.progressRepo.find({
      where: { userId },
      relations: ['lesson'],
    });
    const lessonIds = progress.map((item) => item.lessonId);
    if (!lessonIds.length) return progress;

    const attempts = await this.attemptRepo.find({
      where: { userId, lessonId: In(lessonIds) },
      select: ['lessonId', 'score'],
    });
    const bestScoreByLesson = attempts.reduce<Record<number, number>>((best, attempt) => {
      best[attempt.lessonId] = Math.max(best[attempt.lessonId] ?? 0, attempt.score);
      return best;
    }, {});

    return progress.map((item) => ({
      ...item,
      quizScore: bestScoreByLesson[item.lessonId] ?? item.quizScore,
      quizCompleted: item.quizCompleted || bestScoreByLesson[item.lessonId] !== undefined,
    }));
  }

  async getBadges(userId: number) {
    return this.userBadgeRepo.find({
      where: { userId },
      relations: ['badge'],
    });
  }

  async getXpHistory(userId: number) {
    return this.xpTransactionRepo.find({
      where: { userId },
      relations: ['lesson', 'quizAttempt', 'examAttempt', 'examAttempt.exam'],
      order: { createdAt: 'DESC' },
    });
  }

  async getLeaderboard() {
    return this.userRepo.find({
      select: ['id', 'username', 'xp', 'level'],
      order: { xp: 'DESC' },
      take: 10,
    });
  }

  async getPublicProfile(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      select: ['id', 'username', 'xp', 'level', 'createdAt'],
    });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');

    const [progress, badges, quizAttempts, examAttempts] = await Promise.all([
      this.getProgress(userId),
      this.getBadges(userId),
      this.attemptRepo.find({ where: { userId }, select: ['score'] }),
      this.examAttemptRepo.find({ where: { userId }, select: ['score', 'isValid'] }),
    ]);

    const rank = await this.userRepo
      .createQueryBuilder('user')
      .where('user.xp > :xp', { xp: user.xp })
      .orWhere('user.xp = :xp AND user.id < :id', { xp: user.xp, id: user.id })
      .getCount();
    const quizCompletedLessons = progress.filter((item) => item.quizCompleted).length;
    const quizScores = progress.map((item) => item.quizScore).filter((score): score is number => score !== null && score !== undefined);
    const validExamAttempts = examAttempts.filter((attempt) => attempt.isValid);

    return {
      user,
      rank: rank + 1,
      stats: {
        completedLessons: progress.filter((item) => item.isCompleted).length,
        quizCompleted: quizCompletedLessons,
        quizAttempts: quizAttempts.length,
        averageQuizScore: quizScores.length ? Math.round(quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length) : null,
        examAttempts: validExamAttempts.length,
        averageExamScore: validExamAttempts.length ? Math.round(validExamAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / validExamAttempts.length) : null,
      },
      badges,
      recentProgress: progress
        .filter((item) => item.isCompleted)
        .sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime())
        .slice(0, 8),
    };
  }
}
