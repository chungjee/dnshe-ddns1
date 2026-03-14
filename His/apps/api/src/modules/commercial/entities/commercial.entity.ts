import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Room } from '../../room/entities/room.entity';

@Entity('commercial')
export class Commercial {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'contract_id', nullable: true })
  contractId?: number;

  @Column({ name: 'tenant_name', length: 100, nullable: true })
  tenantName?: string;

  @Column({ name: 'tenant_contact', length: 50, nullable: true })
  tenantContact?: string;

  @Column({ name: 'tenant_phone', length: 20, nullable: true })
  tenantPhone?: string;

  @Column({ name: 'rent_amount', type: 'decimal', precision: 12, scale: 2, default: 0.00 })
  rentAmount: number;

  @Column({ name: 'rent_frequency', type: 'enum', enum: ['monthly', 'quarterly', 'yearly'], default: 'monthly' })
  rentFrequency: string;

  @Column({ name: 'deposit_amount', type: 'decimal', precision: 12, scale: 2, default: 0.00 })
  depositAmount: number;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate?: Date;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate?: Date;

  @Column({ length: 50, default: 'available' })
  @Index()
  status: 'available' | 'rented' | 'maintenance';

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;
}
