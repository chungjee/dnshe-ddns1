import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Room } from '../../room/entities/room.entity';
import { User } from '../../user/entities/user.entity';

@Entity('repairs')
export class Repair {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'reporter_id' })
  reporterId: number;

  @Column({ name: 'reporter_name', length: 100 })
  reporterName: string;

  @Column({ name: 'reporter_phone', length: 20, nullable: true })
  reporterPhone: string;

  @Column({ name: 'reporter_type', length: 50 })
  reporterType: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'images', type: 'json', nullable: true })
  images: string[];

  @Column({ length: 50, default: 'pending' })
  @Index()
  status: string;

  @Column({ length: 50, default: 'medium' })
  priority: string;

  @Column({ name: 'category', length: 50, nullable: true })
  category: string;

  @Column({ name: 'assigned_to', nullable: true })
  @Index()
  assignedTo: number;

  @Column({ name: 'assigned_at', type: 'timestamp', nullable: true })
  assignedAt: Date;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  resolvedAt: Date;

  @Column({ name: 'resolution', type: 'text', nullable: true })
  resolution: string;

  @Column({ name: 'cost', type: 'decimal', precision: 10, scale: 2, nullable: true })
  cost: number;

  @Column({ name: 'feedback', type: 'text', nullable: true })
  feedback: string;

  @Column({ name: 'rating', type: 'int', nullable: true })
  rating: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;
}
