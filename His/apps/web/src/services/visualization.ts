import axios from 'axios';
import { apiClient } from '@/services/api';

export interface VisualizationData {
  id: number;
  scopeType: 'campus' | 'building' | 'floor';
  scopeId: number;
  planType: 'dxf' | 'svg' | 'image';
  filePath: string;
  svgContent?: string;
  name?: string;
  thumbnailPath?: string;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  viewMode: 'svg' | 'map' | 'both';
  createdAt?: string;
  updatedAt?: string;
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
  roomId?: number;
  regionType: 'polygon' | 'rect';
  coordinates: any;
  label?: string;
}

export const visualizationService = {
  getVisualizationData: async (scopeType: string, scopeId: number): Promise<VisualizationData | null> => {
    try {
      const response = await apiClient.get(`/visualization/data/${scopeType}/${scopeId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  getPlanElements: async (planId: number): Promise<PlanElement[]> => {
    const response = await apiClient.get(`/visualization/elements/${planId}`);
    return response.data || [];
  },

  getPlanRegions: async (planId: number): Promise<PlanRegion[]> => {
    const response = await apiClient.get(`/visualization/regions/${planId}`);
    return response.data || [];
  },

  uploadSvgFile: async (file: File, targetType: string, targetId: number, options?: {
    scale?: number;
    offsetX?: number;
    offsetY?: number;
  }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetType', targetType);
    formData.append('targetId', targetId.toString());
    if (options?.scale !== undefined) formData.append('scale', options.scale.toString());
    if (options?.offsetX !== undefined) formData.append('offsetX', options.offsetX.toString());
    if (options?.offsetY !== undefined) formData.append('offsetY', options.offsetY.toString());

    const token = localStorage.getItem('token');
    const response = await axios.post('/api/v1/visualization/upload', formData, {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
};
