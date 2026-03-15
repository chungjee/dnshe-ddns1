import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Room } from '../../room/entities/room.entity';
import { User } from '../../user/entities/user.entity';

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'room_id' })
  @Index()
  roomId: number;

  @Column({ name: 'asset_code', length: 50, unique: true })
  assetCode: string;

  @Column({ name: 'asset_name', length: 100 })
  assetName: string;

  @Column({ length: 50 })
  @Index()
  category: string;

  @Column({ length: 200, nullable: true })
  specification: string;

  @Column({ name: 'purchase_date', type: 'date', nullable: true })
  purchaseDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
  value: number;

  @Column({ name: 'depreciation_years', default: 5 })
  depreciationYears: number;

  @Column({ length: 50, default: 'normal' })
  @Index()
  status: string;

  @Column({ name: 'responsible_person_id', nullable: true })
  @Index()
  responsiblePersonId: number;

  @Column({ name: 'location_description', length: 200, nullable: true })
  locationDescription: string;

  @Column({ name: 'last_maintenance_date', type: 'date', nullable: true })
  lastMaintenanceDate: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'responsible_person_id' })
  responsiblePerson: User;
}
