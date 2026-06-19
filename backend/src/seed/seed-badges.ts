import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { User } from '../entities/user.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { Topic } from '../entities/topic.entity';
import { Lesson } from '../entities/lesson.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';

dotenv.config();

const RESET = process.argv.includes('--reset');

const BADGES = [
  {
    name: 'Bước chân đầu tiên',
    description: 'Hoàn thành bài học đầu tiên trong hệ thống.',
    icon: '📖',
    conditionType: 'first_lesson',
    conditionValue: 1,
  },
  {
    name: 'Chăm chỉ học sử',
    description: 'Hoàn thành 5 bài học.',
    icon: '🎖️',
    conditionType: 'lessons_completed',
    conditionValue: 5,
  },
  {
    name: 'Nhà nghiên cứu trẻ',
    description: 'Hoàn thành 10 bài học.',
    icon: '🏛️',
    conditionType: 'lessons_completed',
    conditionValue: 10,
  },
  {
    name: 'Luyện tập đều đặn',
    description: 'Hoàn thành 3 lượt quiz.',
    icon: '✅',
    conditionType: 'quizzes_completed',
    conditionValue: 3,
  },
  {
    name: 'Điểm tuyệt đối quiz',
    description: 'Có ít nhất 1 quiz đạt 10/10.',
    icon: '⭐',
    conditionType: 'quiz_perfect',
    conditionValue: 1,
  },
  {
    name: 'Vượt mốc 500 XP',
    description: 'Tích lũy tối thiểu 500 XP.',
    icon: '🔥',
    conditionType: 'xp_milestone',
    conditionValue: 500,
  },
  {
    name: 'Người chinh phục kiểm tra',
    description: 'Hoàn thành 1 bài kiểm tra hợp lệ.',
    icon: '🏆',
    conditionType: 'exams_completed',
    conditionValue: 1,
  },
  {
    name: 'Bài kiểm tra hoàn hảo',
    description: 'Có ít nhất 1 bài kiểm tra đạt 10/10.',
    icon: '🥇',
    conditionType: 'exam_perfect',
    conditionValue: 1,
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
    entities: [User, UserProgress, Topic, Lesson, LessonChunk, Quiz, Question, Answer, Badge, UserBadge],
    synchronize: true,
    charset: 'utf8mb4',
  });

  await dataSource.initialize();
  const badgeRepo = dataSource.getRepository(Badge);
  const userBadgeRepo = dataSource.getRepository(UserBadge);

  if (RESET) {
    await userBadgeRepo.clear();
    await badgeRepo.clear();
  }

  for (const item of BADGES) {
    const exists = await badgeRepo.findOne({ where: { name: item.name } });
    if (exists) {
      await badgeRepo.update(exists.id, item);
      continue;
    }
    await badgeRepo.save(badgeRepo.create(item));
  }

  console.log(`[seed:badges] Đã seed ${BADGES.length} thành tích mẫu.`);
  await dataSource.destroy();
}

run().catch((err) => {
  console.error('[seed:badges] Lỗi:', err);
  process.exit(1);
});
