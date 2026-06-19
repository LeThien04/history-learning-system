import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Question } from './question.entity';

@Entity('answers')
export class Answer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  questionId: number;

  @ManyToOne(() => Question, (q) => q.answers)
  @JoinColumn({ name: 'questionId' })
  question: Question;

  @Column({ type: 'text' })
  answerText: string;

  @Column({ default: false })
  isCorrect: boolean;
}
