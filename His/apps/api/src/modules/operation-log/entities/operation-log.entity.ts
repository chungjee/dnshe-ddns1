import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('operation_logs')
export class OperationLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  @Index()
  userId: number;

  @Column({ name: 'username', length: 100 })
  @Index()
  username: string;

  @Column({ name: 'action', length: 50 })
  @Index()
  action: string; // CREATE, UPDATE, DELETE, VIEW, EXPORT

  @Column({ name: 'resource', length: 100 })
  @Index()
  resource: string; // campus, building, room, etc.

  @Column({ name: 'resource_id', nullable: true })
  resourceId?: number;

  @Column({ name: 'method', length: 10 })
  method: string; // GET, POST, PUT, DELETE

  @Column({ name: 'url', length: 500 })
  url: string;

  @Column({ name: 'ip_address', length: 50, nullable: true })
  ipAddress?: string;

  @Column({ name: 'status_code', nullable: true })
  statusCode?: number;

  @Column({ name: 'duration', nullable: true })
  duration?: number; // 执行时间 (ms)

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'request_body', type: 'text', nullable: true })
  requestBody?: string;

  @CreateDateColumn({ name: 'created_at' })
  @Index()
  createdAt: Date;
}
