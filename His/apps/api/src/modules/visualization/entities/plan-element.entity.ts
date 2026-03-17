import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { VisualizationData } from './visualization-data.entity';

@Entity('plan_elements')
export class PlanElement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'floor_plan_id', type: 'int' })
  floorPlanId: number;

  @ManyToOne(() => VisualizationData, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'floor_plan_id' })
  visualizationData?: VisualizationData;

  @Column({ name: 'element_type', type: 'enum', enum: ['wall', 'door', 'window', 'room', 'furniture', 'annotation', 'other'] })
  elementType: string;

  @Column({ name: 'layer_name', length: 100, nullable: true })
  layerName?: string;

  @Column({ type: 'longtext' })
  coordinates: any;

  @Column({ type: 'longtext', nullable: true })
  properties?: any;

  @Column({ type: 'enum', enum: ['dxf', 'manual'], default: 'manual' })
  source: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;
}
