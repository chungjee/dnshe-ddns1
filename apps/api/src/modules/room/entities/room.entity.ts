import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Campus } from '../../campus/entities/campus.entity';
import { Building } from '../../building/entities/building.entity';
import { Floor } from '../../floor/entities/floor.entity';

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'campus_id' })
  @Index()
  campusId: number;

  @Column({ name: 'building_id' })
  @Index()
  buildingId: number;

  @Column({ name: 'floor_id' })
  @Index()
  floorId: number;

  @Column({ name: 'room_number', length: 50 })
  @Index()
  roomNumber: string;

  @Column({ name: 'room_name', length: 100, nullable: true })
  roomName: string;

  @Column({ name: 'room_type', enum: ['standard', 'suite', 'single', 'double', 'lab', 'classroom', 'office', 'commercial'], default: 'standard' })
  @Index()
  roomType: string;

  @Column({ name: 'usage_type', enum: ['staff_housing', 'dormitory', 'office', 'commercial', 'other'], default: 'other' })
  @Index()
  usageType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  area: number;

  @Column({ enum: ['available', 'occupied', 'maintenance', 'reserved'], default: 'available' })
  @Index()
  status: string;

  @Column({ name: 'current_occupant_id', nullable: true })
  currentOccupantId: number;

  @Column({ name: 'floor_plan_x', type: 'decimal', precision: 10, scale: 2, nullable: true })
  floorPlanX: number;

  @Column({ name: 'floor_plan_y', type: 'decimal', precision: 10, scale: 2, nullable: true })
  floorPlanY: number;

  @Column({ name: 'floor_plan_width', type: 'decimal', precision: 10, scale: 2, nullable: true })
  floorPlanWidth: number;

  @Column({ name: 'floor_plan_height', type: 'decimal', precision: 10, scale: 2, nullable: true })
  floorPlanHeight: number;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Campus)
  @JoinColumn({ name: 'campus_id' })
  campus: Campus;

  @ManyToOne(() => Building)
  @JoinColumn({ name: 'building_id' })
  building: Building;

  @ManyToOne(() => Floor)
  @JoinColumn({ name: 'floor_id' })
  floor: Floor;
}
