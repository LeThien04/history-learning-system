import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Exam } from './exam.entity';
import { ExamAttemptAnswer } from './exam-attempt-answer.entity';

@Entity('exam_attempts')
export class ExamAttempt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  examId: number;

  @ManyToOne(() => Exam)
  @JoinColumn({ name: 'examId' })
  exam: Exam;

  @Column()
  questionCount: number;

  @Column()
  correctCount: number;

  @Column()
  score: number;

  @Column({ default: 0 })
  xpEarned: number;

  @Column({ default: 0 })
  durationSeconds: number;

  @Column({ default: true })
  isValid: boolean;

  @CreateDateColumn()
  submittedAt: Date;

  @OneToMany(() => ExamAttemptAnswer, (answer) => answer.attempt)
  answers: ExamAttemptAnswer[];
}
