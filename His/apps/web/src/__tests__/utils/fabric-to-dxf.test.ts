import { fabricObjectToDxfData, planDataToDxfData } from '@/utils/fabric-to-dxf';
import type { PlanElement, PlanRegion } from '@/types/property';

describe('DXF Conversion Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fabricObjectToDxfData', () => {
    test('converts wall line to DXF data', () => {
      const mockWallObj = {
        elementMeta: {
          type: 'wall',
          properties: {}
        },
        x1: 0,
        y1: 0,
        x2: 100,
        y2: 0
      };

      // Mock instanceof check
      Object.defineProperty(mockWallObj, 'constructor', {
        value: { name: 'Line' }
      });

      const result = fabricObjectToDxfData(mockWallObj as any);
      
      expect(result).toEqual({
        type: 'LINE',
        coordinates: {
          start: [0, 0, 0],
          end: [100, 0, 0]
        },
        properties: expect.objectContaining({ length: expect.any(Number) })
      });
    });

    test('converts room rect to DXF data', () => {
      const mockRoomObj = {
        elementMeta: {
          type: 'room',
          properties: {}
        },
        left: 0,
        top: 0,
        width: 200,
        height: 150
      };

      // Mock instanceof check
      Object.defineProperty(mockRoomObj, 'constructor', {
        value: { name: 'Rect' }
      });

      const result = fabricObjectToDxfData(mockRoomObj as any);
      
      expect(result).toEqual({
        type: 'RECTANGLE',
        coordinates: {
          corner1: [0, 0, 0],
          corner2: [200, 150, 0]
        },
        properties: {}
      });
    });

    test('returns null for unsupported element type', () => {
      const mockObj = {
        elementMeta: {
          type: 'unsupported',
          properties: {}
        }
      };

      const result = fabricObjectToDxfData(mockObj as any);
      expect(result).toBeNull();
    });
  });

  describe('planDataToDxfData', () => {
    test('converts plan elements and regions to DXF data', () => {
      const elements: PlanElement[] = [
        {
          id: 1,
          floorPlanId: 1,
          elementType: 'wall',
          coordinates: { x1: 0, y1: 0, x2: 100, y2: 0 },
          properties: {},
          source: 'manual'
        }
      ];

      const regions: PlanRegion[] = [
        {
          id: 1,
          floorPlanId: 1,
          roomId: 1,
          regionType: 'rect',
          coordinates: { left: 0, top: 0, width: 200, height: 150 },
          label: 'Room 1'
        }
      ];

      const result = planDataToDxfData(elements, regions);
      
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('type', 'LINE');
      expect(result[1]).toHaveProperty('type', 'RECTANGLE');
    });

    test('handles empty elements and regions', () => {
      const result = planDataToDxfData([], []);
      expect(result).toEqual([]);
    });
  });
});