import { apiClient } from '@/services/api';

export interface VisualizationData {
  id: number;
  scopeType: 'campus' | 'building' | 'floor';
  scopeId: number;
  planType: 'dxf' | 'svg' | 'image';
  filePath: string;
  thumbnailPath?: string;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  viewMode: 'svg' | 'map' | 'both';
}

export interface PlanElement {
  id: number;
  floorPlanId: number;
  elementType: 'wall' | 'door' | 'window' | 'room' | 'furniture';
  layerName?: string;
  coordinates: any;
  properties: any;
  source: 'dxf' | 'manual';
}

export interface PlanRegion {
  id: number;
  floorPlanId: number;
  roomId: number;
  regionType: 'polygon' | 'rect';
  coordinates: any;
  label: string;
}

export const visualizationService = {
  getVisualizationData: async (scopeType: 'campus' | 'building' | 'floor', scopeId: number): Promise<VisualizationData> => {
    const response = await apiClient.get(`/visualization/data/${scopeType}/${scopeId}`);
    return response.data;
  },

  getPlanElements: async (planId: number): Promise<PlanElement[]> => {
    const response = await apiClient.get(`/visualization/elements/${planId}`);
    return response.data;
  },

  getPlanRegions: async (planId: number): Promise<PlanRegion[]> => {
    const response = await apiClient.get(`/visualization/regions/${planId}`);
    return response.data;
  },

  updateViewMode: async (planId: number, viewMode: 'svg' | 'map' | 'both'): Promise<VisualizationData> => {
    const response = await apiClient.put(`/visualization/data/${planId}`, { viewMode });
    return response.data;
  },

  // DXF相关方法
  uploadDxfFile: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/visualization/dxf/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  },

  parseDxfFile: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/visualization/dxf/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  },

  savePlanData: async (planId: number, elements: PlanElement[], regions: PlanRegion[]): Promise<boolean> => {
    // 创建或更新可视化数据
    let visualizationData: VisualizationData;
    
    try {
      visualizationData = await visualizationService.getVisualizationData('floor', planId);
    } catch (error) {
      // 如果不存在，创建新的
      const response = await apiClient.post('/visualization/data', {
        scopeType: 'floor',
        scopeId: planId,
        planType: 'dxf',
        viewMode: 'svg'
      });
      visualizationData = response.data;
    }

    // 批量创建元素
    if (elements.length > 0) {
      await apiClient.post('/visualization/elements/batch', elements.map(el => ({
        ...el,
        floorPlanId: visualizationData.id
      })));
    }

    // 批量创建区域
    if (regions.length > 0) {
      await apiClient.post('/visualization/regions/batch', regions.map(reg => ({
        ...reg,
        floorPlanId: visualizationData.id
      })));
    }

    return true;
  }
};