import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Exam } from '../entities/exam.entity';
import { ExamQuestion } from '../entities/exam-question.entity';
import { ExamAnswer } from '../entities/exam-answer.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';
import { ExamAttemptAnswer } from '../entities/exam-attempt-answer.entity';
import { Question } from '../entities/question.entity';
import { GamificationService } from '../gamification/gamification.service';

@Injectable()
export class ExamsService {
  constructor(
    @InjectRepository(Exam) private examRepo: Repository<Exam>,
    @InjectRepository(ExamQuestion) private questionRepo: Repository<ExamQuestion>,
    @InjectRepository(ExamAnswer) private answerRepo: Repository<ExamAnswer>,
    @InjectRepository(ExamAttempt) private attemptRepo: Repository<ExamAttempt>,
    @InjectRepository(ExamAttemptAnswer) private attemptAnswerRepo: Repository<ExamAttemptAnswer>,
    @InjectRepository(Question) private quizQuestionRepo: Repository<Question>,
    private gamificationService: GamificationService,
  ) {}

  async listActive() {
    const exams = await this.examRepo.find({ where: { isActive: true }, relations: ['questions'], order: { orderIndex: 'ASC', id: 'DESC' } });
    return exams.map((exam) => ({ ...exam, totalXp: this.totalXp(exam.questions || []), questionCount: exam.questions?.length || 0 }));
  }

  async adminList() {
    const exams = await this.examRepo.find({ relations: ['questions'], order: { orderIndex: 'ASC', id: 'DESC' } });
    return exams.map((exam) => ({
      ...exam,
      totalXp: this.totalXp(exam.questions || []),
      questionCount: exam.questions?.length || 0,
    }));
  }

  async getForTaking(id: number) {
    const exam = await this.examRepo.findOne({ where: { id, isActive: true }, relations: ['questions', 'questions.answers'] });
    if (!exam) throw new NotFoundException('Không tìm thấy bài kiểm tra');
    return this.publicExam(exam);
  }

  getQuestions(examId: number) {
    return this.questionRepo.find({ where: { examId }, relations: ['answers'], order: { orderIndex: 'ASC' } });
  }

  async createExam(data: Partial<Exam>) {
    return this.examRepo.save(this.examRepo.create({
      title: data.title || 'Bài kiểm tra mới',
      description: data.description,
      durationMinutes: Number(data.durationMinutes ?? 30),
      isActive: data.isActive ?? true,
      orderIndex: Number(data.orderIndex ?? 0),
    }));
  }

  async updateExam(id: number, data: Partial<Exam>) {
    await this.examRepo.update(id, {
      title: data.title,
      description: data.description,
      durationMinutes: Number(data.durationMinutes ?? 30),
      isActive: data.isActive,
      orderIndex: Number(data.orderIndex ?? 0),
    });
    return this.examRepo.findOne({ where: { id }, relations: ['questions'] });
  }

  deleteExam(id: number) {
    return this.examRepo.delete(id);
  }

  async createQuestion(examId: number, data: { questionText: string; explanation?: string; xpReward?: number; orderIndex?: number; answers: { answerText: string; isCorrect: boolean }[] }) {
    const question = await this.questionRepo.save(this.questionRepo.create({
      examId,
      questionText: data.questionText,
      explanation: data.explanation,
      xpReward: Number(data.xpReward ?? 10),
      orderIndex: Number(data.orderIndex ?? 0),
    }));
    await this.answerRepo.save((data.answers || []).map((answer) => this.answerRepo.create({ questionId: question.id, ...answer })));
    return this.questionRepo.findOne({ where: { id: question.id }, relations: ['answers'] });
  }

  async importQuestions(examId: number, questionIds: number[]) {
    const questions = await this.quizQuestionRepo.find({ where: { id: In(questionIds) }, relations: ['answers'] });
    const imported = [];
    for (const item of questions) {
      const question = await this.questionRepo.save(this.questionRepo.create({
        examId,
        questionText: item.questionText,
        explanation: item.explanation,
        xpReward: item.xpReward ?? 10,
        orderIndex: item.orderIndex ?? 0,
      }));
      await this.answerRepo.save(item.answers.map((answer) => this.answerRepo.create({
        questionId: question.id,
        answerText: answer.answerText,
        isCorrect: answer.isCorrect,
      })));
      imported.push(question);
    }
    return imported;
  }

  async deleteQuestion(id: number) {
    await this.answerRepo.delete({ questionId: id });
    return this.questionRepo.delete(id);
  }

  async submit(examId: number, userId: number, answers: { questionId: number; answerId: number }[], durationSeconds: number) {
    const exam = await this.examRepo.findOne({ where: { id: examId, isActive: true }, relations: ['questions', 'questions.answers'] });
    if (!exam) throw new NotFoundException('Không tìm thấy bài kiểm tra');
    if (!exam.questions.length) throw new BadRequestException('Bài kiểm tra chưa có câu hỏi');
    if (answers.length !== exam.questions.length) throw new BadRequestException('Vui lòng trả lời đầy đủ câu hỏi');

    const maxSeconds = exam.durationMinutes * 60;
    const isValid = durationSeconds > 0 && durationSeconds <= maxSeconds;
    let correctCount = 0;
    let xpEarned = 0;
    const attemptAnswers: Partial<ExamAttemptAnswer>[] = [];
    const results = [];

    for (const submitted of answers) {
      const question = exam.questions.find((item) => item.id === submitted.questionId);
      if (!question) throw new BadRequestException('Câu hỏi không hợp lệ');
      const selectedAnswer = question.answers.find((item) => item.id === submitted.answerId);
      const correctAnswer = question.answers.find((item) => item.isCorrect);
      if (!selectedAnswer || !correctAnswer) throw new BadRequestException('Đáp án không hợp lệ');
      const isCorrect = selectedAnswer.id === correctAnswer.id;
      if (isCorrect) {
        correctCount++;
        if (isValid) xpEarned += question.xpReward ?? 10;
      }
      attemptAnswers.push({ questionId: question.id, selectedAnswerId: selectedAnswer.id, correctAnswerId: correctAnswer.id, isCorrect });
      results.push({ questionId: question.id, questionText: question.questionText, selectedAnswer: selectedAnswer.answerText, correctAnswer: correctAnswer.answerText, isCorrect, xpReward: question.xpReward ?? 10, explanation: question.explanation });
    }

    const score = Math.round((correctCount / exam.questions.length) * 100);
    const attempt = await this.attemptRepo.save(this.attemptRepo.create({ userId, examId, questionCount: exam.questions.length, correctCount, score, xpEarned, durationSeconds, isValid }));
    await this.attemptAnswerRepo.save(attemptAnswers.map((answer) => this.attemptAnswerRepo.create({ attemptId: attempt.id, ...answer })));
    if (xpEarned > 0) {
      await this.gamificationService.addXP(userId, xpEarned, { sourceType: 'exam_attempt', examAttemptId: attempt.id, description: `Làm bài kiểm tra: ${correctCount}/${exam.questions.length} câu đúng` });
    }
    const newBadges = await this.gamificationService.checkAndAwardBadges(userId);
    return { attemptId: attempt.id, score, correctCount, total: exam.questions.length, xpEarned, durationSeconds, isValid, results, newBadges };
  }

  getUserAttempts(examId: number, userId: number) {
    return this.attemptRepo.find({ where: { examId, userId }, relations: ['answers', 'answers.question', 'answers.question.answers', 'answers.selectedAnswer', 'answers.correctAnswer'], order: { submittedAt: 'DESC' } });
  }

  async getUserAttemptDetail(id: number, userId: number) {
    const attempt = await this.attemptRepo.findOne({
      where: { id },
      relations: ['exam', 'answers', 'answers.question', 'answers.question.answers', 'answers.selectedAnswer', 'answers.correctAnswer'],
    });
    if (!attempt) throw new NotFoundException('Không tìm thấy lần làm bài kiểm tra');
    if (attempt.userId !== userId) throw new ForbiddenException('Không có quyền xem lần làm này');
    return attempt;
  }

  getAdminAttempts(examId: number) {
    return this.attemptRepo.find({ where: { examId }, relations: ['user'], order: { submittedAt: 'DESC' } });
  }

  async getAdminAttemptDetail(id: number) {
    const attempt = await this.attemptRepo.findOne({
      where: { id },
      relations: ['user', 'exam', 'answers', 'answers.question', 'answers.question.answers', 'answers.selectedAnswer', 'answers.correctAnswer'],
    });
    if (!attempt) throw new NotFoundException('Không tìm thấy lần làm bài kiểm tra');
    return attempt;
  }

  private publicExam(exam: Exam) {
    const questions = [...exam.questions].sort((a, b) => a.orderIndex - b.orderIndex);
    return {
      ...exam,
      totalXp: this.totalXp(questions),
      questions: questions.map((question) => ({
        id: question.id,
        examId: question.examId,
        questionText: question.questionText,
        explanation: question.explanation,
        xpReward: question.xpReward ?? 10,
        orderIndex: question.orderIndex,
        answers: [...question.answers].sort((a, b) => a.id - b.id).map((answer) => ({ id: answer.id, answerText: answer.answerText })),
      })),
    };
  }

  private totalXp(questions: ExamQuestion[]) {
    return questions.reduce((sum, question) => sum + (question.xpReward ?? 10), 0);
  }
}
