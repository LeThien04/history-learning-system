import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quiz } from '../entities/quiz.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { QuizAttempt } from '../entities/quiz-attempt.entity';
import { QuizAttemptAnswer } from '../entities/quiz-attempt-answer.entity';
import { GamificationService } from '../gamification/gamification.service';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectRepository(Quiz) private quizRepo: Repository<Quiz>,
    @InjectRepository(UserProgress) private progressRepo: Repository<UserProgress>,
    @InjectRepository(QuizAttempt) private attemptRepo: Repository<QuizAttempt>,
    @InjectRepository(QuizAttemptAnswer) private attemptAnswerRepo: Repository<QuizAttemptAnswer>,
    private gamificationService: GamificationService,
  ) {}

  async getAttempts(lessonId: number, userId: number) {
    return this.attemptRepo.find({
      where: { lessonId, userId },
      order: { submittedAt: 'DESC' },
      relations: ['answers', 'answers.question', 'answers.question.answers', 'answers.selectedAnswer', 'answers.correctAnswer'],
    });
  }

  async submit(lessonId: number, userId: number, answers: { questionId: number; answerId: number }[]) {
    const quiz = await this.quizRepo.findOne({
      where: { lessonId },
      relations: ['questions', 'questions.answers'],
    });
    if (!quiz) throw new BadRequestException('Quiz not found');

    const submittedQuestionIds = new Set(answers.map((answer) => answer.questionId));
    const submittedQuestions = quiz.questions
      .filter((question) => submittedQuestionIds.has(question.id))
      .sort((a, b) => a.orderIndex - b.orderIndex);

    if (![10, 20, 30, 40].includes(submittedQuestions.length)) {
      throw new BadRequestException('Số câu nộp phải là 10, 20, 30 hoặc 40 câu');
    }
    if (answers.length !== submittedQuestions.length) {
      throw new BadRequestException('Vui lòng trả lời đầy đủ tất cả câu hỏi trước khi nộp bài');
    }

    let correctCount = 0;
    let xpEarned = 0;
    const results = [];
    const attemptAnswers: Partial<QuizAttemptAnswer>[] = [];

    for (const submitted of answers) {
      const question = quiz.questions.find((q) => q.id === submitted.questionId);
      if (!question) continue;
      const correctAnswer = question.answers.find((a) => a.isCorrect);
      const selectedAnswer = question.answers.find((a) => a.id === submitted.answerId);
      if (!selectedAnswer || !correctAnswer) {
        throw new BadRequestException('Đáp án nộp không hợp lệ');
      }
      const isCorrect = correctAnswer.id === selectedAnswer.id;
      const questionXp = question.xpReward ?? 10;
      if (isCorrect) {
        correctCount++;
        xpEarned += questionXp;
      }
      results.push({
        questionId: question.id,
        questionText: question.questionText,
        xpReward: questionXp,
        selectedAnswer: selectedAnswer.answerText,
        correctAnswer: correctAnswer.answerText,
        isCorrect,
        explanation: question.explanation,
      });
      attemptAnswers.push({
        questionId: question.id,
        selectedAnswerId: selectedAnswer.id,
        correctAnswerId: correctAnswer.id,
        isCorrect,
      });
    }

    const totalQuestions = submittedQuestions.length;
    const score = Math.round((correctCount / totalQuestions) * 100);

    const attempt = await this.attemptRepo.save(
      this.attemptRepo.create({
        userId,
        lessonId,
        quizId: quiz.id,
        questionCount: totalQuestions,
        correctCount,
        score,
        xpEarned,
      }),
    );
    await this.attemptAnswerRepo.save(
      attemptAnswers.map((answer) =>
        this.attemptAnswerRepo.create({
          attemptId: attempt.id,
          ...answer,
        }),
      ),
    );

    let progress = await this.progressRepo.findOne({ where: { userId, lessonId } });
    if (!progress) progress = this.progressRepo.create({ userId, lessonId });
    progress.quizScore = Math.max(progress.quizScore ?? 0, score);
    progress.quizCompleted = true;
    progress.quizCompletedAt = new Date();
    await this.progressRepo.save(progress);

    await this.gamificationService.addXP(userId, xpEarned, {
      sourceType: 'quiz_attempt',
      lessonId,
      quizAttemptId: attempt.id,
      description: `Làm quiz: ${correctCount}/${totalQuestions} câu đúng`,
    });
    const newBadges = await this.gamificationService.checkAndAwardBadges(userId);

    return { attemptId: attempt.id, score, xpEarned, correctCount, total: totalQuestions, results, newBadges };
  }
}
