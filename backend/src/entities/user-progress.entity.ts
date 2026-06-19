import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';

@Entity('user_progress')
@Unique(['userId', 'lessonId'])
export class UserProgress {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column()
  lessonId: number;

  @ManyToOne(() => User, (u) => u.progress)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Lesson, (l) => l.userProgress)
  @JoinColumn({ name: 'lessonId' })
  lesson: Lesson;

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ nullable: true, type: 'datetime' })
  completedAt: Date;

  @Column({ nullable: true, type: 'int' })
  quizScore: number;

  @Column({ default: false })
  quizCompleted: boolean;

  @Column({ nullable: true, type: 'datetime' })
  quizCompletedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
