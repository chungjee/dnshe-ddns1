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

  @Column({ name: 'scope_type', length: 50 })
  scopeType: 'campus' | 'building' | 'floor';

  @Column({ name: 'scope_id', type: 'int', nullable: false })
  scopeId: number;

  @Column({ name: 'plan_type', length: 50 })
  planType: PlanType;

  @Column({ name: 'file_path', length: 500, nullable: true })
  filePath: string;

  @Column({ name: 'svg_content', type: 'text', nullable: true })
  svgContent: string;

  @Column({ name: 'name', length: 255, nullable: true })
  name: string;

  @Column({ name: 'thumbnail_path', length: 500, nullable: true })
  thumbnailPath: string;

  @Column({ name: 'scale', type: 'decimal', precision: 10, scale: 4, nullable: true, default: 1.0000 })
  scale: number;

  @Column({ name: 'offset_x', type: 'decimal', precision: 10, scale: 4, nullable: true })
  offsetX: number;

  @Column({ name: 'offset_y', type: 'decimal', precision: 10, scale: 4, nullable: true })
  offsetY: number;

  @Column({ name: 'view_mode', length: 50 })
  viewMode: ViewMode;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
