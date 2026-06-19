import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { Topic } from './topic.entity';
import { LessonChunk } from './lesson-chunk.entity';
import { Quiz } from './quiz.entity';
import { UserProgress } from './user-progress.entity';

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  topicId: number;

  @ManyToOne(() => Topic, (t) => t.lessons)
  @JoinColumn({ name: 'topicId' })
  topic: Topic;

  @Column({ length: 255 })
  title: string;

  @Column({ length: 255, unique: true })
  slug: string;

  @Column({ type: 'longtext' })
  content: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({ type: 'longtext', nullable: true })
  context: string;

  @Column({ type: 'longtext', nullable: true })
  developments: string;

  @Column({ type: 'longtext', nullable: true })
  result: string;

  @Column({ type: 'longtext', nullable: true })
  significance: string;

  @Column({ type: 'longtext', nullable: true })
  figures: string;

  @Column({ length: 20 })
  period: string;

  @Column()
  year: number;

  @Column({ nullable: true, length: 500 })
  thumbnailUrl: string;

  @Column({ type: 'simple-json', nullable: true })
  linkVideos: string[];

  @Column({ type: 'simple-json', nullable: true })
  linkImages: string[];

  @Column({ default: 10 })
  readingTime: number;

  @Column({ default: 10 })
  xpReward: number;

  @Column({ default: 0 })
  orderIndex: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => LessonChunk, (c) => c.lesson)
  chunks: LessonChunk[];

  @OneToOne(() => Quiz, (q) => q.lesson)
  quiz: Quiz;

  @OneToMany(() => UserProgress, (up) => up.lesson)
  userProgress: UserProgress[];
}
