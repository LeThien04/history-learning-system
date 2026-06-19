import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { Topic } from '../entities/topic.entity';
import { Lesson } from '../entities/lesson.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';

dotenv.config();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
const RESET = process.argv.includes('--reset') || process.env.ADMIN_RESET === 'true';

async function run() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'vietnam_history',
    entities: [User, Topic, Lesson, LessonChunk, Quiz, Question, Answer, UserProgress, Badge, UserBadge],
    synchronize: true,
    charset: 'utf8mb4',
  });

  await dataSource.initialize();
  const userRepo = dataSource.getRepository(User);

  const existing = await userRepo.findOne({ where: { role: 'admin' } });
  if (existing) {
    if (RESET) {
      existing.password = await bcrypt.hash(ADMIN_PASSWORD, 10);
      existing.username = ADMIN_USERNAME;
      existing.email = ADMIN_EMAIL;
      const saved = await userRepo.save(existing);
      console.log('[seed] Đã reset tài khoản admin:');
      console.log(`        id:       ${saved.id}`);
      console.log(`        username: ${saved.username}`);
      console.log(`        email:    ${saved.email}`);
      console.log(`        password: ${ADMIN_PASSWORD}`);
    } else {
      console.log(`[seed] Admin đã tồn tại: ${existing.email} (id=${existing.id}, username=${existing.username}) — bỏ qua.`);
      console.log('        Dùng `npm run seed -- --reset` để đặt lại mật khẩu admin.');
    }
    await dataSource.destroy();
    return;
  }

  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = userRepo.create({
    username: ADMIN_USERNAME,
    email: ADMIN_EMAIL,
    password: hashed,
    role: 'admin',
  });
  const saved = await userRepo.save(admin);

  console.log('[seed] Đã tạo tài khoản admin:');
  console.log(`        id:       ${saved.id}`);
  console.log(`        username: ${saved.username}`);
  console.log(`        email:    ${saved.email}`);
  console.log(`        password: ${ADMIN_PASSWORD}`);
  console.log('        ⚠ Hãy đổi mật khẩu sau khi đăng nhập lần đầu.');

  await dataSource.destroy();
}

run().catch((err) => {
  console.error('[seed] Lỗi:', err);
  process.exit(1);
});
