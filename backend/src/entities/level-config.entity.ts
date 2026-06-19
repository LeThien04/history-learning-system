import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('level_configs')
@Unique(['level'])
export class LevelConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  level: number;

  @Column({ length: 100 })
  name: string;

  @Column({ default: 0 })
  minXp: number;
}
