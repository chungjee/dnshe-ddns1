import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index, OneToMany } from 'typeorm';
import { Building } from '../../building/entities/building.entity';

@Entity('campuses')
@Index(['name'])
export class Campus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50, unique: true })
  code: string;

  @Column({ length: 200, nullable: true })
  address?: string;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true, name: 'latitude' })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true, name: 'longitude' })
  longitude?: number;

  // 高德地图配置
  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true, name: 'amap_center_x' })
  amapCenterX?: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true, name: 'amap_center_y' })
  amapCenterY?: number;

  @Column({ type: 'int', nullable: true, name: 'amap_zoom', default: 14 })
  amapZoom?: number;

  @Column({ type: 'json', nullable: true, name: 'amap_config' })
  amapConfig?: any;

  @Column({ length: 500, nullable: true, name: 'map_image' })
  mapImage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

  @OneToMany(() => Building, building => building.campus)
  buildings?: Building[];
}
