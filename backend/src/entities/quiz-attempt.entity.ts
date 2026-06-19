import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';
import { Quiz } from './quiz.entity';
import { QuizAttemptAnswer } from './quiz-attempt-answer.entity';

@Entity('quiz_attempts')
export class QuizAttempt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  lessonId: number;

  @ManyToOne(() => Lesson)
  @JoinColumn({ name: 'lessonId' })
  lesson: Lesson;

  @Column()
  quizId: number;

  @ManyToOne(() => Quiz)
  @JoinColumn({ name: 'quizId' })
  quiz: Quiz;

  @Column()
  questionCount: number;

  @Column()
  correctCount: number;

  @Column()
  score: number;

  @Column({ default: 0 })
  xpEarned: number;

  @CreateDateColumn()
  submittedAt: Date;

  @OneToMany(() => QuizAttemptAnswer, (answer) => answer.attempt)
  answers: QuizAttemptAnswer[];
}
