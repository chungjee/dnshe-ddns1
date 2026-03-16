import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from 'typeorm';

export enum PlanType {
  DXF = 'dxf',
  SVG = 'svg',
  IMAGE = 'image'
}

export enum ViewMode {
  SVG = 'svg',
  MAP = 'map',
  BOTH = 'both'
}

@Entity('visualization_data')
@Index(['scopeType', 'scopeId'])
export class VisualizationData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  scopeType: 'campus' | 'building' | 'floor';

  @Column({ type: 'int', nullable: false })
  scopeId: number;

  @Column({ length: 50 })
  planType: PlanType;

  @Column({ type: 'varchar', length: 500, nullable: true })
  filePath: string;

  @Column({ type: 'text', nullable: true })
  svgContent: string;

  @Column({ length: 255, nullable: true })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailPath: string;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true, default: 1.0000 })
  scale: number;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  offsetX: number;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  offsetY: number;

  @Column({ length: 50 })
  viewMode: ViewMode;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
