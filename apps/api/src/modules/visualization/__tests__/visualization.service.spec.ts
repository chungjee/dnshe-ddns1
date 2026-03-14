import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VisualizationService } from '../services/visualization.service';
import { VisualizationData } from '../entities/visualization-data.entity';
import { PlanElement } from '../entities/plan-element.entity';
import { PlanRegion } from '../entities/plan-region.entity';

describe('VisualizationService', () => {
  let service: VisualizationService;
  let visualizationDataRepository: Repository<VisualizationData>;
  let planElementRepository: Repository<PlanElement>;
  let planRegionRepository: Repository<PlanRegion>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VisualizationService,
        {
          provide: getRepositoryToken(VisualizationData),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            softRemove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(PlanElement),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            softRemove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(PlanRegion),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            softRemove: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<VisualizationService>(VisualizationService);
    visualizationDataRepository = module.get(getRepositoryToken(VisualizationData));
    planElementRepository = module.get(getRepositoryToken(PlanElement));
    planRegionRepository = module.get(getRepositoryToken(PlanRegion));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getVisualizationData', () => {
    it('should return visualization data when found', async () => {
      const mockData = { id: 1, scopeType: 'floor', scopeId: 1 } as any;
      jest.spyOn(visualizationDataRepository, 'findOne').mockResolvedValue(mockData);

      const result = await service.getVisualizationData('floor', 1);
      
      expect(result).toEqual(mockData);
      expect(visualizationDataRepository.findOne).toHaveBeenCalledWith({
        where: { scopeType: 'floor', scopeId: 1 },
        withDeleted: true,
      });
    });

    it('should throw NotFoundException when not found', async () => {
      jest.spyOn(visualizationDataRepository, 'findOne').mockResolvedValue(null);

      await expect(service.getVisualizationData('floor', 1)).rejects.toThrow();
    });
  });

  describe('createVisualizationData', () => {
    it('should create new visualization data when not exists', async () => {
      const createDto = { scopeType: 'floor' as const, scopeId: 1 };
      const mockData = { id: 1, ...createDto } as any;
      
      jest.spyOn(visualizationDataRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(visualizationDataRepository, 'create').mockReturnValue(mockData);
      jest.spyOn(visualizationDataRepository, 'save').mockResolvedValue(mockData);

      const result = await service.createVisualizationData(createDto);
      
      expect(result).toEqual(mockData);
      expect(visualizationDataRepository.create).toHaveBeenCalledWith(createDto);
      expect(visualizationDataRepository.save).toHaveBeenCalledWith(mockData);
    });

    it('should update existing visualization data when exists', async () => {
      const createDto = { scopeType: 'floor' as const, scopeId: 1 };
      const existingData = { id: 1, ...createDto, deletedAt: null } as any;
      const updatedData = { ...existingData } as any;
      
      jest.spyOn(visualizationDataRepository, 'findOne').mockResolvedValue(existingData);
      jest.spyOn(service, 'updateVisualizationData').mockResolvedValue(updatedData);

      const result = await service.createVisualizationData(createDto);
      
      expect(result).toEqual(updatedData);
      expect(service.updateVisualizationData).toHaveBeenCalledWith(1, createDto);
    });
  });

  describe('exportToDxf', () => {
    it('should return DXF buffer', async () => {
      const exportData = {};
      const result = await service.exportToDxf(exportData);
      
      expect(result).toBeInstanceOf(Buffer);
      expect(result.toString()).toContain('DXF Export from HIS2026');
    });
  });
});