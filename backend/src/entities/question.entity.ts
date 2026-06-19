import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Quiz } from './quiz.entity';
import { Answer } from './answer.entity';

@Entity('questions')
export class Question {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  quizId: number;

  @ManyToOne(() => Quiz, (q) => q.questions)
  @JoinColumn({ name: 'quizId' })
  quiz: Quiz;

  @Column({ type: 'text' })
  questionText: string;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @Column({ default: 0 })
  orderIndex: number;

  @Column({ default: 10 })
  xpReward: number;

  @OneToMany(() => Answer, (a) => a.question)
  answers: Answer[];
}
