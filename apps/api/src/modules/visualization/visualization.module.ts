import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VisualizationController } from './controllers/visualization.controller';
import { VisualizationService } from './services/visualization.service';
import { VisualizationData } from './entities/visualization-data.entity';
import { PlanElement } from './entities/plan-element.entity';
import { PlanRegion } from './entities/plan-region.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([VisualizationData, PlanElement, PlanRegion]),
  ],
  controllers: [VisualizationController],
  providers: [VisualizationService],
  exports: [VisualizationService],
})
export class VisualizationModule {}