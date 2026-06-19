import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { Lesson } from './lesson.entity';
import { Question } from './question.entity';

@Entity('quizzes')
export class Quiz {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  lessonId: number;

  @OneToOne(() => Lesson, (l) => l.quiz)
  @JoinColumn({ name: 'lessonId' })
  lesson: Lesson;

  @Column({ length: 255 })
  title: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Question, (q) => q.quiz)
  questions: Question[];
}
