import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Lesson } from './lesson.entity';

@Entity('lesson_chunks')
export class LessonChunk {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  lessonId: number;

  @ManyToOne(() => Lesson, (l) => l.chunks)
  @JoinColumn({ name: 'lessonId' })
  lesson: Lesson;

  @Column({ type: 'text' })
  content: string;

  @Column()
  chunkIndex: number;

  @Column({ type: 'text', nullable: true })
  keywords: string;

  @CreateDateColumn()
  createdAt: Date;
}
