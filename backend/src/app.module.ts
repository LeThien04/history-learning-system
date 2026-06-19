import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TopicsModule } from './topics/topics.module';
import { LessonsModule } from './lessons/lessons.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { ChatbotModule } from './chatbot/chatbot.module';
import { GamificationModule } from './gamification/gamification.module';
import { AdminModule } from './admin/admin.module';
import { UploadModule } from './upload/upload.module';
import { ExamsModule } from './exams/exams.module';
import { User } from './entities/user.entity';
import { Topic } from './entities/topic.entity';
import { Lesson } from './entities/lesson.entity';
import { LessonChunk } from './entities/lesson-chunk.entity';
import { Quiz } from './entities/quiz.entity';
import { Question } from './entities/question.entity';
import { Answer } from './entities/answer.entity';
import { UserProgress } from './entities/user-progress.entity';
import { Badge } from './entities/badge.entity';
import { UserBadge } from './entities/user-badge.entity';
import { LevelConfig } from './entities/level-config.entity';
import { QuizAttempt } from './entities/quiz-attempt.entity';
import { QuizAttemptAnswer } from './entities/quiz-attempt-answer.entity';
import { XpTransaction } from './entities/xp-transaction.entity';
import { Exam } from './entities/exam.entity';
import { ExamQuestion } from './entities/exam-question.entity';
import { ExamAnswer } from './entities/exam-answer.entity';
import { ExamAttempt } from './entities/exam-attempt.entity';
import { ExamAttemptAnswer } from './entities/exam-attempt-answer.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DATABASE_HOST', 'localhost'),
        port: parseInt(config.get('DATABASE_PORT', '3306')),
        username: config.get('DATABASE_USER', 'root'),
        password: config.get('DATABASE_PASSWORD', 'password'),
        database: config.get('DATABASE_NAME', 'vietnam_history'),
        entities: [User, Topic, Lesson, LessonChunk, Quiz, Question, Answer, UserProgress, Badge, UserBadge, LevelConfig, QuizAttempt, QuizAttemptAnswer, XpTransaction, Exam, ExamQuestion, ExamAnswer, ExamAttempt, ExamAttemptAnswer],
        synchronize: true,
        charset: 'utf8mb4',
      }),
    }),
    AuthModule,
    UsersModule,
    TopicsModule,
    LessonsModule,
    QuizzesModule,
    ChatbotModule,
    GamificationModule,
    AdminModule,
    UploadModule,
    ExamsModule,
  ],
})
export class AppModule {}
