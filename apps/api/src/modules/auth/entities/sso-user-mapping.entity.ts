import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('sso_user_mapping')
export class SsoUserMapping {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'sso_user_id', unique: true })
  ssoUserId: number;

  @Column({ name: 'sso_user_name' })
  ssoUserName: string;

  @Column({ name: 'his_user_id' })
  hisUserId: number;

  @Column({ name: 'his_username', length: 100 })
  hisUsername: string;

  @Column({ name: 'real_name', length: 100, nullable: true })
  realName: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ name: 'department_id', nullable: true })
  departmentId: number;

  @Column({ name: 'role_id', nullable: true })
  roleId: number;

  @Column({ name: 'user_type', type: 'enum', enum: ['faculty', 'student', 'staff', 'admin'], nullable: true })
  userType: 'faculty' | 'student' | 'staff' | 'admin';

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'last_sync_at', nullable: true })
  lastSyncAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
