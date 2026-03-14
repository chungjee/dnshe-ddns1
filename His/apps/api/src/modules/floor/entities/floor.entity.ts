import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Building } from '../../building/entities/building.entity';

@Entity('floors')
export class Floor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'building_id' })
  @Index()
  buildingId: number;

  @Column({ name: 'floor_number' })
  floorNumber: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  area: number;

  @Column({ name: 'room_count', nullable: true })
  roomCount: number;

  @Column({ name: 'floor_plan_image', length: 255, nullable: true })
  floorPlanImage: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Building)
  @JoinColumn({ name: 'building_id' })
  building: Building;
}
