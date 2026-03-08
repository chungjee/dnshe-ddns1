import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Room } from '../../room/entities/room.entity';

export enum ContractStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  TERMINATED = 'terminated',
}

export enum RentFrequency {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

@Entity('contracts')
export class Contract {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'tenant_name', length: 100 })
  tenantName: string;

  @Column({ name: 'tenant_id_card', length: 50 })
  @Index()
  tenantIdCard: string;

  @Column({ name: 'tenant_phone', length: 20 })
  tenantPhone: string;

  @Column({ name: 'rent_amount', type: 'decimal', precision: 10, scale: 2 })
  rentAmount: number;

  @Column({
    name: 'rent_frequency',
    enum: RentFrequency,
    default: RentFrequency.MONTHLY,
  })
  rentFrequency: RentFrequency;

  @Column({ name: 'deposit_amount', type: 'decimal', precision: 10, scale: 2 })
  depositAmount: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date' })
  endDate: Date;

  @Column({
    enum: ContractStatus,
    default: ContractStatus.ACTIVE,
  })
  @Index()
  status: ContractStatus;

  @Column({ name: 'signed_date', type: 'date' })
  signedDate: Date;

  @Column({ name: 'contract_file', length: 500, nullable: true })
  contractFile: string;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;
}
