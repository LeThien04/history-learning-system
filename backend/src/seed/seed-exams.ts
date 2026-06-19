import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { Exam } from '../entities/exam.entity';
import { ExamQuestion } from '../entities/exam-question.entity';
import { ExamAnswer } from '../entities/exam-answer.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { Lesson } from '../entities/lesson.entity';
import { Topic } from '../entities/topic.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { User } from '../entities/user.entity';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';

dotenv.config();

const RESET = process.argv.includes('--reset');

const EXAM_TEMPLATES = [
  {
    title: 'Kiểm tra tổng hợp giai đoạn 1945-1954',
    description: 'Đề kiểm tra mẫu về giai đoạn kháng chiến chống Pháp, lấy câu hỏi từ các quiz bài học liên quan.',
    durationMinutes: 30,
    period: '1945-1954',
    questionCount: 20,
  },
  {
    title: 'Kiểm tra tổng hợp giai đoạn 1954-1975',
    description: 'Đề kiểm tra mẫu về giai đoạn kháng chiến chống Mỹ, lấy câu hỏi từ các quiz bài học liên quan.',
    durationMinutes: 35,
    period: '1954-1975',
    questionCount: 20,
  },
  {
    title: 'Kiểm tra tổng hợp lịch sử Việt Nam 1945-1975',
    description: 'Đề kiểm tra tổng hợp toàn bộ chương trình hiện có.',
    durationMinutes: 45,
    period: null,
    questionCount: 30,
  },
];

async function run() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'vietnam_history',
    entities: [Exam, ExamQuestion, ExamAnswer, Quiz, Question, Answer, Lesson, Topic, LessonChunk, UserProgress, User, Badge, UserBadge],
    synchronize: true,
    charset: 'utf8mb4',
  });

  await dataSource.initialize();
  const examRepo = dataSource.getRepository(Exam);
  const examQuestionRepo = dataSource.getRepository(ExamQuestion);
  const examAnswerRepo = dataSource.getRepository(ExamAnswer);
  const quizRepo = dataSource.getRepository(Quiz);

  if (RESET) {
    const exams = await examRepo.find({ relations: ['questions'] });
    for (const exam of exams) {
      const questionIds = exam.questions?.map((question) => question.id) || [];
      if (questionIds.length) await examAnswerRepo.delete(questionIds.map((questionId) => ({ questionId })));
    }
    await examQuestionRepo.clear();
    await examRepo.clear();
    console.log('[seed:exams] --reset: đã xóa bài kiểm tra mẫu cũ.');
  }

  const quizzes = await quizRepo.find({
    relations: ['lesson', 'questions', 'questions.answers'],
    order: { lessonId: 'ASC' },
  });

  let created = 0;
  let skipped = 0;
  let createdQuestions = 0;

  for (const template of EXAM_TEMPLATES) {
    const existing = await examRepo.findOne({ where: { title: template.title }, relations: ['questions'] });
    if (existing && !RESET) {
      skipped++;
      console.log(`[seed:exams] = Bỏ qua "${template.title}" vì đã tồn tại.`);
      continue;
    }

    const exam = existing || await examRepo.save(examRepo.create({
      title: template.title,
      description: template.description,
      durationMinutes: template.durationMinutes,
      isActive: true,
      orderIndex: created,
    }));
    if (existing) {
      exam.description = template.description;
      exam.durationMinutes = template.durationMinutes;
      exam.isActive = true;
      await examRepo.save(exam);
    } else {
      created++;
    }

    const sourceQuestions = quizzes
      .filter((quiz) => !template.period || quiz.lesson?.period === template.period)
      .flatMap((quiz) => quiz.questions || [])
      .filter((question) => question.answers?.length >= 2)
      .slice(0, template.questionCount);

    for (let i = 0; i < sourceQuestions.length; i++) {
      const source = sourceQuestions[i];
      const question = await examQuestionRepo.save(examQuestionRepo.create({
        examId: exam.id,
        questionText: source.questionText,
        explanation: source.explanation,
        xpReward: source.xpReward ?? 10,
        orderIndex: i + 1,
      }));
      await examAnswerRepo.save(source.answers.map((answer) => examAnswerRepo.create({
        questionId: question.id,
        answerText: answer.answerText,
        isCorrect: answer.isCorrect,
      })));
      createdQuestions++;
    }

    console.log(`[seed:exams] + "${template.title}": ${sourceQuestions.length} câu, ${sourceQuestions.reduce((sum, q) => sum + (q.xpReward ?? 10), 0)} XP.`);
  }

  console.log(`[seed:exams] Tổng: tạo ${created} đề, thêm ${createdQuestions} câu, bỏ qua ${skipped}.`);
  console.log('        Dùng `npm run seed:exams -- --reset` để xóa rồi tạo lại bài kiểm tra mẫu.');
  await dataSource.destroy();
}

run().catch((err) => {
  console.error('[seed:exams] Lỗi:', err);
  process.exit(1);
});
