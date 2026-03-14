/**
 * Fabric.js 到 DXF 转换工具
 */
import { fabric } from 'fabric';
import type { PlanElement, PlanRegion } from '@/types/property';

interface FabricObjectData {
  type: string;
  coordinates: any;
  properties: any;
}

/**
 * 将Fabric.js对象转换为DXF兼容的数据格式
 */
export function fabricObjectToDxfData(fabricObj: fabric.Object): FabricObjectData | null {
  try {
    if (!fabricObj.elementMeta) {
      return null;
    }

    const { type, properties } = fabricObj.elementMeta;
    let dxfData: FabricObjectData | null = null;

    switch (type) {
      case 'wall':
        if (fabricObj instanceof fabric.Line) {
          dxfData = {
            type: 'LINE',
            coordinates: {
              start: [fabricObj.x1, fabricObj.y1, 0],
              end: [fabricObj.x2, fabricObj.y2, 0]
            },
            properties: {
              ...properties,
              length: fabricObj.get('length') || Math.sqrt(
                Math.pow(fabricObj.x2 - fabricObj.x1, 2) + 
                Math.pow(fabricObj.y2 - fabricObj.y1, 2)
              )
            }
          };
        } else if (fabricObj instanceof fabric.Polyline) {
          dxfData = {
            type: 'LWPOLYLINE',
            coordinates: {
              points: fabricObj.points.map((p: any) => [p.x, p.y, 0])
            },
            properties: {
              ...properties,
              closed: false
            }
          };
        }
        break;

      case 'room':
        if (fabricObj instanceof fabric.Rect) {
          dxfData = {
            type: 'RECTANGLE',
            coordinates: {
              corner1: [fabricObj.left, fabricObj.top, 0],
              corner2: [fabricObj.left + fabricObj.width, fabricObj.top + fabricObj.height, 0]
            },
            properties: properties
          };
        } else if (fabricObj instanceof fabric.Polygon) {
          dxfData = {
            type: 'LWPOLYLINE',
            coordinates: {
              points: fabricObj.points.map((p: any) => [p.x, p.y, 0])
            },
            properties: {
              ...properties,
              closed: true
            }
          };
        }
        break;

      case 'door':
      case 'window':
      case 'furniture':
        if (fabricObj instanceof fabric.Rect) {
          dxfData = {
            type: 'INSERT',
            coordinates: {
              insert: [fabricObj.left + fabricObj.width / 2, fabricObj.top + fabricObj.height / 2, 0],
              scale: [1, 1, 1],
              rotation: 0
            },
            properties: {
              ...properties,
              block_name: getElementBlockName(type),
              width: fabricObj.width,
              height: fabricObj.height
            }
          };
        }
        break;

      default:
        console.warn(`Unsupported element type for DXF export: ${type}`);
        return null;
    }

    return dxfData;

  } catch (error) {
    console.error('Error converting Fabric object to DXF data:', error);
    return null;
  }
}

/**
 * 根据元素类型获取DXF块名称
 */
function getElementBlockName(type: string): string {
  switch (type) {
    case 'door': return 'DOOR_STANDARD';
    case 'window': return 'WINDOW_STANDARD';
    case 'furniture': return 'FURNITURE_DESK';
    default: return 'CUSTOM_ELEMENT';
  }
}

/**
 * 将PlanElement/PlanRegion数据转换为DXF兼容格式
 */
export function planDataToDxfData(elements: PlanElement[], regions: PlanRegion[]): any[] {
  const dxfElements: any[] = [];

  // 转换普通元素
  elements.forEach(element => {
    const elementType = getElementDxfType(element.elementType);
    let dxfElement: any = null;

    switch (elementType) {
      case 'LINE':
        dxfElement = {
          type: 'LINE',
          coordinates: element.coordinates,
          properties: element.properties,
          layer: getLayerNameByType(element.elementType)
        };
        break;

      case 'LWPOLYLINE':
        dxfElement = {
          type: 'LWPOLYLINE',
          coordinates: element.coordinates,
          properties: {
            ...element.properties,
            closed: false
          },
          layer: getLayerNameByType(element.elementType)
        };
        break;

      case 'INSERT':
        dxfElement = {
          type: 'INSERT',
          coordinates: {
            insert: [0, 0, 0], // 需要从coordinates中提取
            scale: [1, 1, 1],
            rotation: 0
          },
          properties: {
            ...element.properties,
            block_name: getElementBlockName(element.elementType)
          },
          layer: getLayerNameByType(element.elementType)
        };
        break;
    }

    if (dxfElement) {
      dxfElements.push(dxfElement);
    }
  });

  // 转换房间区域
  regions.forEach(region => {
    const regionType = region.regionType === 'polygon' ? 'LWPOLYLINE' : 'RECTANGLE';
    let dxfRegion: any = null;

    if (regionType === 'LWPOLYLINE') {
      dxfRegion = {
        type: 'LWPOLYLINE',
        coordinates: region.coordinates,
        properties: {
          closed: true
        },
        layer: 'A-ROOM'
      };
    } else {
      dxfRegion = {
        type: 'RECTANGLE',
        coordinates: region.coordinates,
        properties: {},
        layer: 'A-ROOM'
      };
    }

    if (dxfRegion) {
      dxfElements.push(dxfRegion);
    }
  });

  return dxfElements;
}

/**
 * 根据元素类型获取DXF实体类型
 */
function getElementDxfType(elementType: string): string {
  switch (elementType) {
    case 'wall': return 'LINE';
    case 'door': return 'INSERT';
    case 'window': return 'INSERT';
    case 'furniture': return 'INSERT';
    default: return 'LINE';
  }
}

/**
 * 根据元素类型获取图层名称
 */
function getLayerNameByType(elementType: string): string {
  switch (elementType) {
    case 'wall': return 'A-WALL';
    case 'door': return 'A-DOOR';
    case 'window': return 'A-WIND';
    case 'furniture': return 'A-FURN';
    default: return '0';
  }
}