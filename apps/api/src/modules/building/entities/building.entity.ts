import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Campus } from '../../campus/entities/campus.entity';

@Entity('buildings')
export class Building {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'campus_id' })
  @Index()
  campusId: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50 })
  code: string;

  @Column({ name: 'building_type', enum: ['dormitory', 'office', 'commercial', 'other'] })
  @Index()
  buildingType: string;

  @Column({ name: 'total_floors', nullable: true })
  totalFloors: number;

  @Column({ name: 'total_rooms', nullable: true })
  totalRooms: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  area: number;

  @Column({ name: 'year_built', nullable: true })
  yearBuilt: number;

  @Column({ name: 'floor_plan_id', nullable: true })
  floorPlanId: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Campus)
  @JoinColumn({ name: 'campus_id' })
  campus: Campus;
}
