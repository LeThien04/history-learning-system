import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';
import { QuizAttempt } from './quiz-attempt.entity';
import { ExamAttempt } from './exam-attempt.entity';

export type XpTransactionSource = 'lesson_complete' | 'quiz_attempt' | 'exam_attempt' | 'admin_adjustment' | 'system';

@Entity('xp_transactions')
export class XpTransaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  amount: number;

  @Column()
  balanceAfter: number;

  @Column({ default: 'system' })
  sourceType: XpTransactionSource;

  @Column({ nullable: true })
  lessonId: number;

  @ManyToOne(() => Lesson, { nullable: true })
  @JoinColumn({ name: 'lessonId' })
  lesson: Lesson;

  @Column({ nullable: true })
  quizAttemptId: number;

  @ManyToOne(() => QuizAttempt, { nullable: true })
  @JoinColumn({ name: 'quizAttemptId' })
  quizAttempt: QuizAttempt;

  @Column({ nullable: true })
  examAttemptId: number;

  @ManyToOne(() => ExamAttempt, { nullable: true })
  @JoinColumn({ name: 'examAttemptId' })
  examAttempt: ExamAttempt;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;
}
