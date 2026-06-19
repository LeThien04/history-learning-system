import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Exam } from './exam.entity';
import { ExamAnswer } from './exam-answer.entity';

@Entity('exam_questions')
export class ExamQuestion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  examId: number;

  @ManyToOne(() => Exam, (exam) => exam.questions)
  @JoinColumn({ name: 'examId' })
  exam: Exam;

  @Column({ type: 'text' })
  questionText: string;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @Column({ default: 10 })
  xpReward: number;

  @Column({ default: 0 })
  orderIndex: number;

  @OneToMany(() => ExamAnswer, (answer) => answer.question)
  answers: ExamAnswer[];
}
