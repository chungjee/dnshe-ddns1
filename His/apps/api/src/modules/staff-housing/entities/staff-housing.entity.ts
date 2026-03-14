import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Room } from '../../room/entities/room.entity';

@Entity('staff_housing')
export class StaffHousing {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'employee_id' })
  @Index()
  employeeId: number;

  @Column({ name: 'housing_type', length: 50 })
  @Index()
  housingType: 'transit' | 'welfare';

  @Column({ name: 'rent_standard', type: 'decimal', precision: 10, scale: 2, nullable: true })
  rentStandard?: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date' })
  endDate: Date;

  @Column({ length: 50 })
  @Index()
  status: 'active' | 'expired' | 'terminated';

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Room, { nullable: true })
  @JoinColumn({ name: 'room_id' })
  room?: Room;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'employee_id' })
  employee?: User;
}
