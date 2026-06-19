import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ExamQuestion } from './exam-question.entity';

@Entity('exams')
export class Exam {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 30 })
  durationMinutes: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  orderIndex: number;

  @OneToMany(() => ExamQuestion, (question) => question.exam)
  questions: ExamQuestion[];
}
