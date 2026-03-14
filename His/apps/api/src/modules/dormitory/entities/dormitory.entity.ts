import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Room } from '../../room/entities/room.entity';

@Entity('dormitory')
export class Dormitory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'bed_count' })
  bedCount: number;

  @Column({ name: 'occupied_beds', default: 0 })
  occupiedBeds: number;

  @Column({ name: 'gender_limit', length: 50, nullable: true })
  genderLimit?: 'male' | 'female' | 'mixed';

  @Column({ name: 'grade_limit', length: 100, nullable: true })
  gradeLimit?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Room, { nullable: true })
  @JoinColumn({ name: 'room_id' })
  room?: Room;
}
