import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { VisualizationData } from './visualization-data.entity';

@Entity('plan_regions')
export class PlanRegion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'floor_plan_id', type: 'int' })
  floorPlanId: number;

  @ManyToOne(() => VisualizationData, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'floor_plan_id' })
  visualizationData?: VisualizationData;

  @Column({ name: 'room_id', type: 'int', nullable: true })
  roomId?: number;

  @Column({ name: 'region_type', type: 'enum', enum: ['polygon', 'rect', 'circle'] })
  regionType: string;

  @Column({ type: 'longtext' })
  coordinates: any;

  @Column({ length: 100, nullable: true })
  label?: string;

  @Column({ length: 20, nullable: true })
  color?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;
}
