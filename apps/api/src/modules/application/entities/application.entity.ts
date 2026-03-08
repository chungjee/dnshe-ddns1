import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Room } from '../../room/entities/room.entity';

@Entity('applications')
export class Application {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'applicant_id' })
  @Index()
  applicantId: number;

  @Column({ name: 'applicant_type', enum: ['faculty', 'student'] })
  @Index()
  applicantType: string;

  @Column({ name: 'room_type_wanted', length: 100 })
  roomTypeWanted: string;

  @Column({ type: 'text' })
  reason: string;

  @Column({ enum: ['pending', 'approved', 'rejected'], default: 'pending' })
  @Index()
  status: string;

  @Column({ name: 'applied_room_id', nullable: true })
  @Index()
  appliedRoomId: number;

  @CreateDateColumn({ name: 'applied_at', type: 'timestamp' })
  appliedAt: Date;

  @Column({ name: 'reviewed_by', nullable: true })
  reviewedBy: number;

  @Column({ name: 'reviewed_at', type: 'timestamp', nullable: true })
  reviewedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'applicant_id' })
  applicant: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewed_by' })
  reviewer: User;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'applied_room_id' })
  appliedRoom: Room;
}
