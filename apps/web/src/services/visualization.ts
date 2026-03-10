export interface VisualizationData {
  id: number
  scopeType: 'campus' | 'building' | 'floor'
  scopeId: number
  planType: 'dxf' | 'svg' | 'image'
  filePath: string
  thumbnailPath?: string
  scale?: number
  offsetX?: number
  offsetY?: number
  viewMode: 'svg' | 'map' | 'both'
}

export interface PlanElement {
  id: number
  floorPlanId: number
  elementType: 'wall' | 'door' | 'window' | 'room' | 'furniture'
  layerName?: string
  coordinates: any
  properties: any
  source: 'dxf' | 'manual'
}

export interface PlanRegion {
  id: number
  floorPlanId: number
  roomId: number
  regionType: 'polygon' | 'rect'
  coordinates: any
  label: string
}

export const visualizationService = {
  getVisualizationData: async (scopeType: 'campus' | 'building' | 'floor', scopeId: number): Promise<VisualizationData> => {
    // TODO: Implement actual API call
    console.log(`Getting visualization data for ${scopeType} ${scopeId}`)
    return {
      id: 1,
      scopeType,
      scopeId,
      planType: 'svg',
      filePath: '',
      viewMode: 'svg'
    }
  },

  getPlanElements: async (planId: number): Promise<PlanElement[]> => {
    // TODO: Implement actual API call
    console.log(`Getting plan elements for plan ${planId}`)
    return []
  },

  getPlanRegions: async (planId: number): Promise<PlanRegion[]> => {
    // TODO: Implement actual API call
    console.log(`Getting plan regions for plan ${planId}`)
    return []
  },

  updateViewMode: async (planId: number, viewMode: 'svg' | 'map' | 'both'): Promise<VisualizationData> => {
    // TODO: Implement actual API call
    console.log(`Updating view mode to ${viewMode} for plan ${planId}`)
    return {
      id: planId,
      scopeType: 'floor',
      scopeId: 1,
      planType: 'svg',
      filePath: '',
      viewMode
    }
  }
}