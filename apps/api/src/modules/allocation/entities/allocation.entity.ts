import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Room } from '../../room/entities/room.entity';

@Entity('allocations')
export class Allocation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'occupant_id' })
  @Index()
  occupantId: number;

  @Column({ name: 'occupant_type', enum: ['faculty', 'student', 'staff'] })
  @Index()
  occupantType: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: Date;

  @Column({ name: 'allocation_type', enum: ['transit', 'welfare', 'dormitory', 'office'] })
  @Index()
  allocationType: string;

  @Column({ enum: ['active', 'expired', 'terminated'], default: 'active' })
  @Index()
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'occupant_id' })
  occupant: User;
}
