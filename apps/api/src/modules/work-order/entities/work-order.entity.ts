import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Room } from '../../room/entities/room.entity';
import { User } from '../../user/entities/user.entity';

@Entity('work_orders')
export class WorkOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_number', length: 50, unique: true })
  @Index()
  orderNumber: string;

  @Column({ name: 'room_id', nullable: true })
  @Index()
  roomId: number;

  @Column({ name: 'title', length: 200 })
  title: string;

  @Column({ name: 'description', type: 'text' })
  description: string;

  @Column({ name: 'reporter_id' })
  reporterId: number;

  @Column({ name: 'reporter_name', length: 100 })
  reporterName: string;

  @Column({ name: 'reporter_phone', length: 20, nullable: true })
  reporterPhone: string;

  @Column({ name: 'handler_id', nullable: true })
  @Index()
  handlerId: number;

  @Column({ name: 'handler_name', length: 100, nullable: true })
  handlerName: string;

  @Column({ enum: ['pending', 'processing', 'completed', 'closed', 'cancelled'], default: 'pending' })
  @Index()
  status: string;

  @Column({ enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' })
  @Index()
  priority: string;

  @Column({ name: 'category', length: 50, nullable: true })
  category: string;

  @Column({ name: 'scheduled_at', type: 'timestamp', nullable: true })
  scheduledAt: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ name: 'resolution', type: 'text', nullable: true })
  resolution: string;

  @Column({ name: 'rating', type: 'int', nullable: true })
  rating: number;

  @Column({ name: 'feedback', type: 'text', nullable: true })
  feedback: string;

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
  @JoinColumn({ name: 'handler_id' })
  handler: User;
}
