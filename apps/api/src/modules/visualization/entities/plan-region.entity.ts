import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { VisualizationData } from './visualization-data.entity';

export enum RegionType {
  POLYGON = 'polygon',
  RECT = 'rect'
}

@Entity('plan_regions')
export class PlanRegion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  floorPlanId: number;

  @ManyToOne(() => VisualizationData, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'floor_plan_id' })
  visualizationData: VisualizationData;

  @Column({ type: 'int', nullable: false })
  roomId: number;

  @Column({ length: 50 })
  regionType: RegionType;

  @Column({ type: 'json', nullable: false })
  coordinates: any;

  @Column({ type: 'varchar', length: 200, nullable: false })
  label: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}