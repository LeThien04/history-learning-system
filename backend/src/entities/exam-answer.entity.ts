import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ExamQuestion } from './exam-question.entity';

@Entity('exam_answers')
export class ExamAnswer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  questionId: number;

  @ManyToOne(() => ExamQuestion, (question) => question.answers)
  @JoinColumn({ name: 'questionId' })
  question: ExamQuestion;

  @Column({ type: 'text' })
  answerText: string;

  @Column({ default: false })
  isCorrect: boolean;
}
