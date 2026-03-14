import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { VisualizationData } from './visualization-data.entity';

export enum ElementType {
  WALL = 'wall',
  DOOR = 'door',
  WINDOW = 'window',
  ROOM = 'room',
  FURNITURE = 'furniture'
}

export enum ElementSource {
  DXF = 'dxf',
  MANUAL = 'manual'
}

@Entity('plan_elements')
export class PlanElement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  floorPlanId: number;

  @ManyToOne(() => VisualizationData, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'floor_plan_id' })
  visualizationData: VisualizationData;

  @Column({ length: 50 })
  elementType: ElementType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  layerName: string;

  @Column({ type: 'json', nullable: false })
  coordinates: any;

  @Column({ type: 'json', nullable: false, default: {} })
  properties: any;

  @Column({ length: 50 })
  source: ElementSource;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}