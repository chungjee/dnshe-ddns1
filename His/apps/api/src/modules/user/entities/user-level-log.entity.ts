import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('user_level_logs')
export class UserLevelLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  @Index()
  userId: number;

  @Column({ name: 'old_role_id', nullable: true })
  oldRoleId: number;

  @Column({ name: 'new_role_id' })
  newRoleId: number;

  @Column({ name: 'changed_by' })
  @Index()
  changedBy: number;

  @Column({ length: 255, nullable: true })
  reason: string;

  @CreateDateColumn({ name: 'changed_at' })
  @Index()
  changedAt: Date;
}
