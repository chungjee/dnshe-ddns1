/**
 * DXF 到 Fabric.js 转换工具
 */
import { fabric } from 'fabric';
import type { PlanElement, PlanRegion } from '@/types/property';

interface DXFElement {
  type: string;
  layer: string;
  coordinates: any;
  properties: any;
}

/**
 * 将DXF元素转换为Fabric.js对象
 */
export function dxfElementToFabricObject(element: DXFElement): fabric.Object | null {
  try {
    const { type, coordinates, properties } = element;
    
    let fabricObj: fabric.Object | null = null;
    
    switch (type) {
      case 'LINE':
        fabricObj = new fabric.Line([
          coordinates.start[0], 
          coordinates.start[1], 
          coordinates.end[0], 
          coordinates.end[1]
        ], {
          stroke: getLayerColor(element.layer),
          strokeWidth: 2,
          selectable: true,
          hasControls: true,
          lockRotation: true,
          elementMeta: {
            type: categorizeDxfElement(element),
            id: Date.now() + Math.random(),
            properties: properties,
            source: 'dxf'
          }
        });
        break;
        
      case 'LWPOLYLINE':
      case 'POLYLINE':
        if (coordinates.points && coordinates.points.length > 0) {
          const points = coordinates.points.map((p: number[]) => ({
            x: p[0],
            y: p[1]
          }));
          
          if (properties.closed) {
            // 闭合多边形 - 房间区域
            fabricObj = new fabric.Polygon(points, {
              fill: 'rgba(70, 130, 180, 0.2)',
              stroke: '#4a90e2',
              strokeWidth: 2,
              selectable: true,
              hasControls: true,
              elementMeta: {
                type: 'room',
                id: Date.now() + Math.random(),
                properties: properties,
                source: 'dxf'
              }
            });
          } else {
            // 开放多段线 - 墙体
            fabricObj = new fabric.Polyline(points, {
              stroke: getLayerColor(element.layer),
              strokeWidth: 2,
              selectable: true,
              hasControls: true,
              elementMeta: {
                type: 'wall',
                id: Date.now() + Math.random(),
                properties: properties,
                source: 'dxf'
              }
            });
          }
        }
        break;
        
      case 'CIRCLE':
        fabricObj = new fabric.Circle({
          left: coordinates.center[0] - coordinates.radius,
          top: coordinates.center[1] - coordinates.radius,
          radius: coordinates.radius,
          fill: getLayerColor(element.layer),
          stroke: getLayerColor(element.layer),
          strokeWidth: 1,
          selectable: true,
          hasControls: true,
          elementMeta: {
            type: categorizeDxfElement(element),
            id: Date.now() + Math.random(),
            properties: properties,
            source: 'dxf'
          }
        });
        break;
        
      case 'INSERT':
        // 块插入 - 门、窗、家具等
        const blockType = categorizeDxfElement(element);
        const blockSize = getBlockSizeByType(blockType);
        
        fabricObj = new fabric.Rect({
          left: coordinates.insert[0] - blockSize.width / 2,
          top: coordinates.insert[1] - blockSize.height / 2,
          width: blockSize.width,
          height: blockSize.height,
          fill: getFillColorByType(blockType),
          stroke: getStrokeColorByType(blockType),
          strokeWidth: 1,
          selectable: true,
          hasControls: true,
          elementMeta: {
            type: blockType,
            id: Date.now() + Math.random(),
            properties: properties,
            source: 'dxf'
          }
        });
        break;
        
      default:
        console.warn(`Unsupported DXF element type: ${type}`);
        return null;
    }
    
    return fabricObj;
    
  } catch (error) {
    console.error('Error converting DXF element to Fabric object:', error);
    return null;
  }
}

/**
 * 将DXF解析结果转换为PlanElement和PlanRegion数组
 */
export function dxfResultToPlanData(dxfResult: any): { elements: PlanElement[]; regions: PlanRegion[] } {
  const elements: PlanElement[] = [];
  const regions: PlanRegion[] = [];
  
  // 处理所有元素类别
  const allElements = [
    ...dxfResult.elements.walls,
    ...dxfResult.elements.doors,
    ...dxfResult.elements.windows,
    ...dxfResult.elements.furniture,
    ...dxfResult.elements.other
  ];
  
  const rooms = [...dxfResult.elements.rooms];
  
  // 转换普通元素
  allElements.forEach((element: DXFElement, index: number) => {
    const elementType = categorizeDxfElement(element);
    
    elements.push({
      id: index + 1,
      floorPlanId: 0, // 将在保存时设置
      elementType: elementType as any,
      coordinates: element.coordinates,
      properties: element.properties || {},
      source: 'dxf'
    });
  });
  
  // 转换房间区域
  rooms.forEach((element: DXFElement, index: number) => {
    regions.push({
      id: index + 1,
      floorPlanId: 0, // 将在保存时设置
      roomId: index + 1,
      regionType: element.type === 'LWPOLYLINE' || element.type === 'POLYLINE' ? 'polygon' : 'rect',
      coordinates: element.coordinates,
      label: `Room ${index + 1}`
    });
  });
  
  return { elements, regions };
}

/**
 * 根据图层名称分类DXF元素
 */
function categorizeDxfElement(element: DXFElement): string {
  const layerName = element.layer.toUpperCase();
  const entityName = element.properties?.block_name?.toUpperCase() || '';
  
  // 墙体判断
  if (anyContains(layerName, ['WALL', '墙体', 'QIAN', 'A-WALL'])) {
    return 'wall';
  }
  
  // 门判断
  if (anyContains(layerName, ['DOOR', '门', 'MEN', 'A-DOOR']) || 
      anyContains(entityName, ['DOOR', '门'])) {
    return 'door';
  }
  
  // 窗判断
  if (anyContains(layerName, ['WINDOW', '窗', 'CHUANG', 'A-WIND']) || 
      anyContains(entityName, ['WINDOW', '窗'])) {
    return 'window';
  }
  
  // 家具判断
  if (anyContains(layerName, ['FURNITURE', '家具', 'JIAJU', 'A-FURN'])) {
    return 'furniture';
  }
  
  // 房间判断
  if (anyContains(layerName, ['ROOM', '房间', 'FANG', 'A-ROOM', 'AREA'])) {
    return 'room';
  }
  
  // 默认分类
  if (element.type === 'LINE') return 'wall';
  if (element.type === 'INSERT') return 'furniture';
  if (element.type === 'CIRCLE' || element.type === 'ARC') return 'window';
  
  return 'other';
}

/**
 * 获取图层颜色
 */
function getLayerColor(layerName: string): string {
  const layer = layerName.toUpperCase();
  
  if (anyContains(layer, ['WALL', '墙体'])) return '#333333';
  if (anyContains(layer, ['DOOR', '门'])) return '#8B4513';
  if (anyContains(layer, ['WINDOW', '窗'])) return '#87CEEB';
  if (anyContains(layer, ['FURNITURE', '家具'])) return '#D2691E';
  if (anyContains(layer, ['ROOM', '房间'])) return '#4a90e2';
  
  return '#666666';
}

/**
 * 根据类型获取填充颜色
 */
function getFillColorByType(type: string): string {
  switch (type) {
    case 'door': return '#8B4513';
    case 'window': return '#87CEEB';
    case 'furniture': return '#D2691E';
    case 'room': return 'rgba(70, 130, 180, 0.2)';
    default: return '#666666';
  }
}

/**
 * 根据类型获取描边颜色
 */
function getStrokeColorByType(type: string): string {
  switch (type) {
    case 'door': return '#654321';
    case 'window': return '#4682B4';
    case 'furniture': return '#8B4513';
    case 'room': return '#4a90e2';
    default: return '#333333';
  }
}

/**
 * 根据类型获取默认尺寸
 */
function getBlockSizeByType(type: string): { width: number; height: number } {
  switch (type) {
    case 'door': return { width: 30, height: 80 };
    case 'window': return { width: 60, height: 40 };
    case 'furniture':
      // 这里可以根据具体家具类型进一步细分
      return { width: 100, height: 50 };
    default: return { width: 50, height: 50 };
  }
}

/**
 * 检查字符串是否包含任何关键词
 */
function anyContains(str: string, keywords: string[]): boolean {
  return keywords.some(keyword => str.includes(keyword));
}