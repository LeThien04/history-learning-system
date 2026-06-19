import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Lesson } from '../entities/lesson.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { QuizAttempt } from '../entities/quiz-attempt.entity';
import { GamificationService } from '../gamification/gamification.service';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson) private lessonRepo: Repository<Lesson>,
    @InjectRepository(UserProgress)
    private progressRepo: Repository<UserProgress>,
    @InjectRepository(QuizAttempt)
    private attemptRepo: Repository<QuizAttempt>,
    private gamificationService: GamificationService,
  ) {}

  async findAll(userId?: number) {
    const lessons = await this.lessonRepo.find({
      relations: ['topic'],
      order: { topicId: 'ASC', orderIndex: 'ASC' },
    });
    if (!userId) return lessons;
    const progress = await this.progressRepo.find({ where: { userId } });
    const attempts = await this.attemptRepo.find({
      where: { userId, lessonId: In(lessons.map((lesson) => lesson.id)) },
      select: ['lessonId', 'score', 'submittedAt'],
    });
    const bestScoreByLesson = attempts.reduce<Record<number, number>>((best, attempt) => {
      best[attempt.lessonId] = Math.max(best[attempt.lessonId] ?? 0, attempt.score);
      return best;
    }, {});
    return lessons.map((l) => {
      const p = progress.find((pr) => pr.lessonId === l.id);
      const bestQuizScore = bestScoreByLesson[l.id];
      return {
        ...l,
        content: undefined,
        context: undefined,
        developments: undefined,
        result: undefined,
        significance: undefined,
        figures: undefined,
        progress: this.toProgressDto(p, bestQuizScore),
      };
    });
  }

  async findOne(id: number, userId?: number) {
    const lesson = await this.lessonRepo.findOne({
      where: { id },
      relations: ['topic', 'chunks', 'quiz', 'quiz.questions', 'quiz.questions.answers'],
    });
    if (!lesson) return null;
    let progress = null;
    let bestQuizScore: number | undefined;
    if (userId) {
      progress = await this.progressRepo.findOne({
        where: { userId, lessonId: id },
      });
      const bestAttempt = await this.attemptRepo.findOne({
        where: { userId, lessonId: id },
        order: { score: 'DESC' },
        select: ['score'],
      });
      bestQuizScore = bestAttempt?.score;
    }
    return { ...lesson, progress: this.toProgressDto(progress, bestQuizScore) };
  }

  async getQuiz(lessonId: number, count = 20) {
    const lesson = await this.lessonRepo.findOne({
      where: { id: lessonId },
      relations: ['quiz', 'quiz.questions', 'quiz.questions.answers'],
    });
    if (!lesson?.quiz) return null;
    const quiz = lesson.quiz;
    const questionCount = [10, 20, 30, 40].includes(count) ? count : 20;
    const questions = this.shuffle([...quiz.questions]).slice(0, questionCount);

    return {
      ...quiz,
      questions: questions.map((q) => ({
        id: q.id,
        quizId: q.quizId,
        questionText: q.questionText,
        explanation: q.explanation,
        orderIndex: q.orderIndex,
        xpReward: q.xpReward ?? 10,
        answers: [...q.answers]
          .sort((a, b) => a.id - b.id)
          .map((a) => ({ id: a.id, answerText: a.answerText })),
      })),
    };
  }

  async complete(lessonId: number, userId: number) {
    const lesson = await this.lessonRepo.findOne({ where: { id: lessonId } });
    if (!lesson) return null;

    let progress = await this.progressRepo.findOne({
      where: { userId, lessonId },
    });
    if (progress?.isCompleted) {
      const newBadges = await this.gamificationService.checkAndAwardBadges(userId);
      return { xpEarned: 0, newBadges, progress: this.toProgressDto(progress) };
    }

    if (!progress) {
      progress = this.progressRepo.create({ userId, lessonId });
    }
    progress.isCompleted = true;
    progress.completedAt = new Date();
    await this.progressRepo.save(progress);

    const xpEarned = lesson.xpReward ?? 10;
    await this.gamificationService.addXP(userId, xpEarned, {
      sourceType: 'lesson_complete',
      lessonId,
      description: `Hoàn thành bài học: ${lesson.title}`,
    });

    const newBadges = await this.gamificationService.checkAndAwardBadges(userId);
    return { xpEarned, newBadges, progress: this.toProgressDto(progress) };
  }

  private toProgressDto(progress?: UserProgress | null, bestQuizScore?: number) {
    if (!progress) return null;

    return {
      id: progress.id,
      userId: progress.userId,
      lessonId: progress.lessonId,
      isCompleted: progress.isCompleted,
      completedAt: progress.completedAt,
      quizScore: bestQuizScore ?? progress.quizScore,
      quizCompleted: progress.quizCompleted || bestQuizScore !== undefined,
      quizCompletedAt: progress.quizCompletedAt,
    };
  }

  private shuffle<T>(items: T[]) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
}
