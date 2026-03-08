import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  @Index()
  username: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash: string;

  @Column({ name: 'real_name', length: 100 })
  realName: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ name: 'department_id', nullable: true })
  departmentId: number;

  @Column({ name: 'department_name', length: 100, nullable: true })
  departmentName: string;

  @Column({ name: 'user_type', enum: ['faculty', 'student', 'staff', 'admin'] })
  @Index()
  userType: string;

  @Column({ name: 'student_id', length: 50, nullable: true })
  studentId: string;

  @Column({ name: 'employee_id', length: 50, nullable: true })
  employeeId: string;

  @Column({ enum: ['male', 'female', 'other'], nullable: true })
  gender: string;

  @Column({ name: 'id_card', length: 18, nullable: true })
  idCard: string;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ name: 'last_login_ip', length: 50, nullable: true })
  lastLoginIp: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
