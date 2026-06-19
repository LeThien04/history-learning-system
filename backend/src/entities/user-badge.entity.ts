import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Badge } from './badge.entity';

@Entity('user_badges')
export class UserBadge {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column()
  badgeId: number;

  @ManyToOne(() => User, (u) => u.badges)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Badge, (b) => b.userBadges)
  @JoinColumn({ name: 'badgeId' })
  badge: Badge;

  @CreateDateColumn()
  earnedAt: Date;
}
