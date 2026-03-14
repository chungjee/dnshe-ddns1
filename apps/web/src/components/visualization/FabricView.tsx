import React, { useRef, useEffect, useState } from 'react';
import { fabric } from 'fabric';
import type { PlanElement, PlanRegion } from '@/types/property';
import DXFImporter from './DXFImporter';
import DxfExportService from '@/services/dxf-export';
import { planDataToDxfData } from '@/utils/fabric-to-dxf';
import { DimensionTool } from '@/utils/dimension-tool';
import ExportService from '@/services/export';

interface FabricViewProps {
  planId: number;
  width: number;
  height: number;
  onElementsChange?: (elements: PlanElement[]) => void;
  onRegionsChange?: (regions: PlanRegion[]) => void;
}

const FabricView: React.FC<FabricViewProps> = ({ 
  planId, 
  width, 
  height, 
  onElementsChange, 
  onRegionsChange 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState<'select' | 'wall' | 'door' | 'window' | 'room' | 'furniture'>('select');
  const [selectedElement, setSelectedElement] = useState<fabric.Object | null>(null);
  const [furnitureType, setFurnitureType] = useState<'desk' | 'chair' | 'bed' | 'sofa'>('desk');
  const [layers, setLayers] = useState<Array<{ id: string; name: string; visible: boolean; color: string; order: number }>>([
    { id: 'walls', name: 'Walls', visible: true, color: '#333333', order: 1 },
    { id: 'doors', name: 'Doors', visible: true, color: '#8B4513', order: 2 },
    { id: 'windows', name: 'Windows', visible: true, color: '#87CEEB', order: 3 },
    { id: 'rooms', name: 'Rooms', visible: true, color: '#4a90e2', order: 4 },
    { id: 'furniture', name: 'Furniture', visible: true, color: '#D2691E', order: 5 }
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [objectCount, setObjectCount] = useState(0);
  const [gridSize, setGridSize] = useState(10);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showDimensions, setShowDimensions] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dimensionToolRef = useRef<DimensionTool | null>(null);
  
  // 响应式检测
  useEffect(() => {
    const checkMobile = () => {
      const isMobileDevice = window.innerWidth <= 768;
      setIsMobile(isMobileDevice);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);
  
  // 性能优化：对象数量限制
  const MAX_OBJECTS = 1000;
  
  // 性能优化：渲染节流
  const renderThrottle = useRef<NodeJS.Timeout | null>(null);
  
  // 性能优化：对象计数
  const updateObjectCount = () => {
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      const count = canvas.getObjects().length;
      setObjectCount(count);
    }
  };

  // 网格吸附函数
  const snapToGridCoord = (value: number): number => {
    if (!snapToGrid) return value;
    return Math.round(value / gridSize) * gridSize;
  };
  
  // 操作历史管理
  const saveToHistory = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    const json = JSON.stringify(canvas.toJSON());
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(json);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };
  
  const undo = () => {
    if (historyIndex <= 0) return;
    
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    const prevState = history[historyIndex - 1];
    canvas.loadFromJSON(JSON.parse(prevState), () => {
      canvas.renderAll();
      setHistoryIndex(historyIndex - 1);
      updateObjectCount();
      
      // 更新尺寸标注
      if (showDimensions && dimensionToolRef.current) {
        dimensionToolRef.current.generateAllDimensions();
      }
    });
  };
  
  const redo = () => {
    if (historyIndex >= history.length - 1) return;
    
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    const nextState = history[historyIndex + 1];
    canvas.loadFromJSON(JSON.parse(nextState), () => {
      canvas.renderAll();
      setHistoryIndex(historyIndex + 1);
      updateObjectCount();
      
      // 更新尺寸标注
      if (showDimensions && dimensionToolRef.current) {
        dimensionToolRef.current.generateAllDimensions();
      }
    });
  };

  // 在handleSave函数后添加图层控制函数
  const toggleLayerVisibility = (layerId: string) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
    );
    setLayers(updatedLayers);
    
    // 更新画布上对应元素的可见性
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    canvas.getObjects().forEach((obj: any) => {
      if (obj.elementMeta) {
        const elementType = obj.elementMeta.type;
        let shouldShow = true;
        let targetColor = '#666666';
        
        if (elementType === 'wall') {
          shouldShow = updatedLayers.find(l => l.id === 'walls')?.visible || false;
          targetColor = updatedLayers.find(l => l.id === 'walls')?.color || '#333333';
        }
        else if (elementType === 'door') {
          shouldShow = updatedLayers.find(l => l.id === 'doors')?.visible || false;
          targetColor = updatedLayers.find(l => l.id === 'doors')?.color || '#8B4513';
        }
        else if (elementType === 'window') {
          shouldShow = updatedLayers.find(l => l.id === 'windows')?.visible || false;
          targetColor = updatedLayers.find(l => l.id === 'windows')?.color || '#87CEEB';
        }
        else if (elementType === 'room') {
          shouldShow = updatedLayers.find(l => l.id === 'rooms')?.visible || false;
          targetColor = updatedLayers.find(l => l.id === 'rooms')?.color || '#4a90e2';
        }
        else if (elementType === 'furniture') {
          shouldShow = updatedLayers.find(l => l.id === 'furniture')?.visible || false;
          targetColor = updatedLayers.find(l => l.id === 'furniture')?.color || '#D2691E';
        }
        
        obj.set({ visible: shouldShow });
        // 更新颜色
        if (obj instanceof fabric.Line) {
          obj.set({ stroke: targetColor });
        } else if (obj instanceof fabric.Rect || obj instanceof fabric.Polygon) {
          obj.set({ fill: targetColor, stroke: targetColor });
        }
      }
    });
    
    canvas.requestRenderAll();
  };
  
  const updateLayerColor = (layerId: string, color: string) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId ? { ...layer, color } : layer
    );
    setLayers(updatedLayers);
    
    // 更新画布上对应元素的颜色
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    canvas.getObjects().forEach((obj: any) => {
      if (obj.elementMeta) {
        const elementType = obj.elementMeta.type;
        let targetLayer = null;
        
        if (elementType === 'wall' && layerId === 'walls') targetLayer = updatedLayers.find(l => l.id === 'walls');
        else if (elementType === 'door' && layerId === 'doors') targetLayer = updatedLayers.find(l => l.id === 'doors');
        else if (elementType === 'window' && layerId === 'windows') targetLayer = updatedLayers.find(l => l.id === 'windows');
        else if (elementType === 'room' && layerId === 'rooms') targetLayer = updatedLayers.find(l => l.id === 'rooms');
        else if (elementType === 'furniture' && layerId === 'furniture') targetLayer = updatedLayers.find(l => l.id === 'furniture');
        
        if (targetLayer) {
          const targetColor = targetLayer.color;
          if (obj instanceof fabric.Line) {
            obj.set({ stroke: targetColor });
          } else if (obj instanceof fabric.Rect || obj instanceof fabric.Polygon) {
            obj.set({ fill: targetColor, stroke: targetColor });
          }
        }
      }
    });
    
    canvas.requestRenderAll();
  };

  // 初始化Fabric画布
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#f5f5f5',
      selection: true,
      preserveObjectStacking: true,
      // 性能优化配置
      enableRetinaScaling: false,
      objectCaching: true,
      skipTargetFind: false,
      // 移动端支持
      touchAction: 'pan-y',
      allowTouchScrolling: true
    });

    fabricCanvasRef.current = canvas;
    
    // 创建尺寸标注工具
    dimensionToolRef.current = new DimensionTool(canvas);

    // 设置画布事件监听器
    setupCanvasEventListeners(canvas);

    // 添加对象选择事件
    canvas.on('selection:created', handleObjectSelection);
    canvas.on('selection:updated', handleObjectSelection);
    canvas.on('selection:cleared', () => setSelectedElement(null));
    
    // 保存初始状态到历史记录
    saveToHistory();

    // 添加键盘事件监听
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'z':
            if (!e.shiftKey) {
              undo();
            } else {
              redo();
            }
            e.preventDefault();
            break;
          case 'y':
            if (!e.shiftKey) {
              redo();
            }
            e.preventDefault();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // 添加触摸事件监听（移动端优化）
    const handleTouchStart = (e: TouchEvent) => {
      if (isMobile && fabricCanvasRef.current) {
        const touch = e.touches[0];
        const mouseEv = new MouseEvent('mousedown', {
          clientX: touch.clientX,
          clientY: touch.clientY
        });
        fabricCanvasRef.current.upperCanvasEl.dispatchEvent(mouseEv);
      }
    };

    const handleTouchMove = () => {
      if (isMobile && fabricCanvasRef.current) {
        // 触摸移动由Fabric.js原生处理
      }
    };

    const handleTouchEnd = () => {
      if (isMobile && fabricCanvasRef.current) {
        const mouseEv = new MouseEvent('mouseup', {});
        fabricCanvasRef.current.upperCanvasEl.dispatchEvent(mouseEv);
      }
    };

    if (isMobile && canvasRef.current) {
      canvasRef.current.addEventListener('touchstart', handleTouchStart);
      canvasRef.current.addEventListener('touchmove', handleTouchMove);
      canvasRef.current.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      canvas.off('mouse:down', handleMouseDown);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
      canvas.off('selection:created', handleObjectSelection);
      canvas.off('selection:updated', handleObjectSelection);
      canvas.off('selection:cleared', () => setSelectedElement(null));
      window.removeEventListener('keydown', handleKeyDown);
      
      if (isMobile && canvasRef.current) {
        canvasRef.current.removeEventListener('touchstart', handleTouchStart);
        canvasRef.current.removeEventListener('touchmove', handleTouchMove);
        canvasRef.current.removeEventListener('touchend', handleTouchEnd);
      }
      
      canvas.dispose();
    };
  }, [width, height, isMobile]);

  const setupCanvasEventListeners = (canvas: fabric.Canvas) => {
    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);
  };

  const handleMouseDown = (opt: fabric.IEvent) => {
    if (currentTool === 'select') return;
    
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    setIsDrawing(true);
    
    // 根据工具类型创建不同的元素
    switch (currentTool) {
      case 'wall':
        createWall(opt.pointer?.x || 0, opt.pointer?.y || 0);
        break;
      case 'door':
        createDoor(opt.pointer?.x || 0, opt.pointer?.y || 0);
        break;
      case 'window':
        createWindow(opt.pointer?.x || 0, opt.pointer?.y || 0);
        break;
      case 'room':
        createRoom(opt.pointer?.x || 0, opt.pointer?.y || 0);
        break;
      case 'furniture':
        createFurniture(opt.pointer?.x || 0, opt.pointer?.y || 0, furnitureType);
        break;
      default:
        break;
    }
    
    // 保存到历史记录
    setTimeout(() => saveToHistory(), 100);
  };

  const handleMouseMove = (opt: fabric.IEvent) => {
    if (!isDrawing || currentTool === 'select') return;
    
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (!activeObject) return;

    // 根据工具类型调整元素大小
    switch (currentTool) {
      case 'wall':
        if (activeObject instanceof fabric.Line) {
          activeObject.set({
            x2: snapToGridCoord(opt.pointer?.x || 0),
            y2: snapToGridCoord(opt.pointer?.y || 0)
          });
          
          // 渲染节流
          if (renderThrottle.current) {
            clearTimeout(renderThrottle.current);
          }
          renderThrottle.current = setTimeout(() => {
            canvas.requestRenderAll();
          }, 16); // ~60fps
          
          // 保存到历史记录（防抖）
          clearTimeout((window as any).saveHistoryTimer);
          (window as any).saveHistoryTimer = setTimeout(() => saveToHistory(), 500);
        }
        break;
      case 'room':
        if (activeObject instanceof fabric.Rect) {
          const startX = activeObject.left || 0;
          const startY = activeObject.top || 0;
          const currentX = snapToGridCoord(opt.pointer?.x || 0);
          const currentY = snapToGridCoord(opt.pointer?.y || 0);
          
          const width = Math.abs(currentX - startX);
          const height = Math.abs(currentY - startY);
          const left = Math.min(startX, currentX);
          const top = Math.min(startY, currentY);
          
          activeObject.set({
            left,
            top,
            width,
            height
          });
          
          // 渲染节流
          if (renderThrottle.current) {
            clearTimeout(renderThrottle.current);
          }
          renderThrottle.current = setTimeout(() => {
            canvas.requestRenderAll();
          }, 16); // ~60fps
          
          // 保存到历史记录（防抖）
          clearTimeout((window as any).saveHistoryTimer);
          (window as any).saveHistoryTimer = setTimeout(() => saveToHistory(), 500);
        }
        break;
      default:
        break;
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    // 保存到历史记录
    if (fabricCanvasRef.current) {
      saveToHistory();
    }
  };

  const handleObjectSelection = (e: fabric.IEvent) => {
    if (e.selected && e.selected.length > 0) {
      setSelectedElement(e.selected[0]);
    } else {
      setSelectedElement(null);
    }
  };

  const createWall = (x: number, y: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    // 性能检查：对象数量限制
    if (canvas.getObjects().length >= MAX_OBJECTS) {
      alert(`对象数量已达到上限 (${MAX_OBJECTS})，请删除一些对象后再添加`);
      return;
    }
    
    const snappedX = snapToGridCoord(x);
    const snappedY = snapToGridCoord(y);
    
    const wall = new fabric.Line([snappedX, snappedY, snappedX + 100, snappedY], {
      stroke: '#333',
      strokeWidth: 6,
      selectable: true,
      hasControls: true,
      lockRotation: true,
      elementMeta: {
        type: 'wall',
        id: Date.now(),
        properties: {}
      }
    });

    canvas.add(wall);
    canvas.setActiveObject(wall);
    updateObjectCount();
    
    // 自动添加尺寸标注（如果启用）
    if (showDimensions && dimensionToolRef.current) {
      dimensionToolRef.current.addWallDimension(wall);
    }
  };

  const createRoom = (x: number, y: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    // 性能检查：对象数量限制
    if (canvas.getObjects().length >= MAX_OBJECTS) {
      alert(`对象数量已达到上限 (${MAX_OBJECTS})，请删除一些对象后再添加`);
      return;
    }
    
    const snappedX = snapToGridCoord(x);
    const snappedY = snapToGridCoord(y);

    const room = new fabric.Rect({
      left: snappedX,
      top: snappedY,
      width: 200,
      height: 150,
      fill: 'rgba(70, 130, 180, 0.2)',
      stroke: '#4a90e2',
      strokeWidth: 2,
      selectable: true,
      hasControls: true,
      elementMeta: {
        type: 'room',
        id: Date.now(),
        properties: {}
      }
    });

    canvas.add(room);
    canvas.setActiveObject(room);
    updateObjectCount();
    
    // 自动添加尺寸标注（如果启用）
    if (showDimensions && dimensionToolRef.current) {
      dimensionToolRef.current.addRoomDimensions(room);
    }
  };

  const createDoor = (x: number, y: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // 创建门的矩形表示
    const door = new fabric.Rect({
      left: x,
      top: y,
      width: 30,
      height: 80,
      fill: '#8B4513',
      stroke: '#654321',
      strokeWidth: 1,
      selectable: true,
      hasControls: true,
      elementMeta: {
        type: 'door',
        id: Date.now(),
        properties: { doorType: 'standard' }
      }
    });

    canvas.add(door);
    canvas.setActiveObject(door);
    updateObjectCount();
  };

  const createWindow = (x: number, y: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // 创建窗的矩形表示
    const window = new fabric.Rect({
      left: x,
      top: y,
      width: 60,
      height: 40,
      fill: '#87CEEB',
      stroke: '#4682B4',
      strokeWidth: 1,
      selectable: true,
      hasControls: true,
      elementMeta: {
        type: 'window',
        id: Date.now(),
        properties: { windowType: 'standard' }
      }
    });

    canvas.add(window);
    canvas.setActiveObject(window);
    updateObjectCount();
  };

  const createFurniture = (x: number, y: number, type: 'desk' | 'chair' | 'bed' | 'sofa') => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    let furniture: fabric.Object;
    let fillColor: string;
    let dimensions: { width: number; height: number };

    switch (type) {
      case 'desk':
        fillColor = '#D2691E';
        dimensions = { width: 120, height: 60 };
        break;
      case 'chair':
        fillColor = '#8B4513';
        dimensions = { width: 40, height: 40 };
        break;
      case 'bed':
        fillColor = '#CD853F';
        dimensions = { width: 180, height: 90 };
        break;
      case 'sofa':
        fillColor = '#A52A2A';
        dimensions = { width: 160, height: 80 };
        break;
      default:
        fillColor = '#D2691E';
        dimensions = { width: 100, height: 50 };
    }

    furniture = new fabric.Rect({
      left: x,
      top: y,
      width: dimensions.width,
      height: dimensions.height,
      fill: fillColor,
      stroke: '#8B4513',
      strokeWidth: 1,
      selectable: true,
      hasControls: true,
      elementMeta: {
        type: 'furniture',
        id: Date.now(),
        properties: { furnitureType: type }
      }
    });

    canvas.add(furniture);
    canvas.setActiveObject(furniture);
    updateObjectCount();
  };

  const handleToolChange = (tool: 'select' | 'wall' | 'door' | 'window' | 'room' | 'furniture') => {
    setCurrentTool(tool);
  };

  const handleSave = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // 将画布对象转换为PlanElement和PlanRegion数据
    const elements: PlanElement[] = [];
    const regions: PlanRegion[] = [];

    canvas.getObjects().forEach((obj: any) => {
      if (obj.elementMeta) {
        if (obj.elementMeta.type === 'room') {
          regions.push({
            id: obj.elementMeta.id,
            floorPlanId: planId,
            roomId: obj.elementMeta.id,
            regionType: 'rect',
            coordinates: {
              left: obj.left,
              top: obj.top,
              width: obj.width,
              height: obj.height
            },
            label: `Room ${obj.elementMeta.id}`
          });
        } else {
          elements.push({
            id: obj.elementMeta.id,
            floorPlanId: planId,
            elementType: obj.elementMeta.type as any,
            coordinates: obj instanceof fabric.Line ? {
              x1: obj.x1,
              y1: obj.y1,
              x2: obj.x2,
              y2: obj.y2
            } : {
              left: obj.left,
              top: obj.top,
              width: obj.width,
              height: obj.height
            },
            properties: obj.elementMeta.properties,
            source: 'manual'
          });
        }
      }
    });

    onElementsChange?.(elements);
    onRegionsChange?.(regions);
    
    // 更新尺寸标注
    if (showDimensions && dimensionToolRef.current) {
      dimensionToolRef.current.generateAllDimensions();
    }
  };

  const handleDxfImportSuccess = (elements: any[], regions: any[]) => {
    // 更新状态
    onElementsChange?.(elements as PlanElement[]);
    onRegionsChange?.(regions as PlanRegion[]);
    
    // 也添加到画布（如果需要）
    console.log('DXF import successful, elements:', elements.length, 'regions:', regions.length);
  };

  const handleFabricObjectsImport = (objects: fabric.Object[]) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    // 清空现有对象（可选）
    // canvas.clear();
    
    // 添加新对象
    objects.forEach(obj => {
      canvas.add(obj);
    });
    
    canvas.requestRenderAll();
    updateObjectCount();
  };

  const handleExportDxf = async () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    try {
      // 获取当前元素和区域数据
      const elements: PlanElement[] = [];
      const regions: PlanRegion[] = [];

      canvas.getObjects().forEach((obj: any) => {
        if (obj.elementMeta) {
          if (obj.elementMeta.type === 'room') {
            regions.push({
              id: obj.elementMeta.id,
              floorPlanId: planId,
              roomId: obj.elementMeta.id,
              regionType: 'rect',
              coordinates: {
                left: obj.left,
                top: obj.top,
                width: obj.width,
                height: obj.height
              },
              label: `Room ${obj.elementMeta.id}`
            });
          } else {
            elements.push({
              id: obj.elementMeta.id,
              floorPlanId: planId,
              elementType: obj.elementMeta.type as any,
              coordinates: obj instanceof fabric.Line ? {
                x1: obj.x1,
                y1: obj.y1,
                x2: obj.x2,
                y2: obj.y2
              } : {
                left: obj.left,
                top: obj.top,
                width: obj.width,
                height: obj.height
              },
              properties: obj.elementMeta.properties,
              source: 'manual'
            });
          }
        }
      });

      // 转换为DXF格式
      const dxfElements = planDataToDxfData(elements, regions);
      
      // 导出DXF文件
      const blob = await DxfExportService.exportToDxf(dxfElements, regions, `floor_plan_${planId}.dxf`);
      DxfExportService.downloadDxfFile(blob, `floor_plan_${planId}.dxf`);
      
    } catch (error) {
      console.error('DXF export failed:', error);
      alert('导出DXF文件失败，请重试');
    }
  };

  return (
    <div className="fabric-view-container" style={{ 
      width: '100%', 
      height: '100%',
      overflow: 'auto'
    }}>
      <div className="fabric-toolbar" style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        padding: isMobile ? '8px' : '12px',
        backgroundColor: '#f9f9f9',
        borderBottom: '1px solid #ddd'
      }}>
        <button 
          className={`tool-btn ${currentTool === 'select' ? 'active' : ''}`}
          onClick={() => handleToolChange('select')}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Select
        </button>
        <button 
          className={`tool-btn ${currentTool === 'wall' ? 'active' : ''}`}
          onClick={() => handleToolChange('wall')}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Wall
        </button>
        <button 
          className={`tool-btn ${currentTool === 'door' ? 'active' : ''}`}
          onClick={() => handleToolChange('door')}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Door
        </button>
        <button 
          className={`tool-btn ${currentTool === 'window' ? 'active' : ''}`}
          onClick={() => handleToolChange('window')}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Window
        </button>
        <button 
          className={`tool-btn ${currentTool === 'room' ? 'active' : ''}`}
          onClick={() => handleToolChange('room')}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Room
        </button>
        <button 
          className={`tool-btn ${currentTool === 'furniture' ? 'active' : ''}`}
          onClick={() => handleToolChange('furniture')}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Furniture
        </button>
        <button 
          onClick={handleSave}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Save
        </button>
        <button 
          onClick={undo} 
          disabled={historyIndex <= 0}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Undo
        </button>
        <button 
          onClick={redo} 
          disabled={historyIndex >= history.length - 1}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Redo
        </button>
        <button 
          onClick={handleExportDxf}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Export DXF
        </button>
        <button 
          onClick={() => {
            if (fabricCanvasRef.current) {
              ExportService.exportToSvg(fabricCanvasRef.current, `floor_plan_${planId}.svg`);
            }
          }}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Export SVG
        </button>
        <button 
          onClick={() => {
            if (fabricCanvasRef.current) {
              ExportService.exportToPng(fabricCanvasRef.current, `floor_plan_${planId}.png`);
            }
          }}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Export PNG
        </button>
        <button 
          onClick={() => {
            if (fabricCanvasRef.current) {
              ExportService.exportToJpeg(fabricCanvasRef.current, `floor_plan_${planId}.jpg`);
            }
          }}
          style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}
        >
          Export JPEG
        </button>
        <button onClick={() => {
          if (dimensionToolRef.current) {
            dimensionToolRef.current.toggleDimensions();
            setShowDimensions(!showDimensions);
          }
        }}>
          {showDimensions ? 'Hide Dimensions' : 'Show Dimensions'}
        </button>
      </div>
      
      <div style={{ 
        padding: '8px', 
        fontSize: '12px', 
        color: objectCount > MAX_OBJECTS * 0.8 ? '#ff4d4f' : '#666'
      }}>
        Objects: {objectCount}/{MAX_OBJECTS}
        <label style={{ marginLeft: '16px' }}>
          <input 
            type="checkbox" 
            checked={snapToGrid} 
            onChange={(e) => setSnapToGrid(e.target.checked)} 
          />
          Snap to Grid
        </label>
        <select 
          value={gridSize} 
          onChange={(e) => setGridSize(Number(e.target.value))}
          style={{ marginLeft: '8px' }}
        >
          <option value={5}>5px</option>
          <option value={10}>10px</option>
          <option value={20}>20px</option>
          <option value={50}>50px</option>
        </select>
      </div>
      
      <DXFImporter 
        onImportSuccess={handleDxfImportSuccess}
        onFabricObjectsImport={handleFabricObjectsImport}
      />
      
      <div className="layer-controls" style={{ 
        padding: '8px', 
        border: '1px solid #ddd', 
        borderRadius: '4px', 
        marginTop: '8px',
        backgroundColor: '#f9f9f9',
        maxHeight: isMobile ? '150px' : 'auto',
        overflowY: 'auto'
      }}>
        <h4 style={{ fontSize: isMobile ? '14px' : '16px' }}>Layers</h4>
        {layers.map(layer => (
          <div key={layer.id} style={{ display: 'flex', alignItems: 'center', margin: '4px 0', flexWrap: 'wrap' }}>
            <label style={{ marginRight: '8px', fontSize: isMobile ? '12px' : '14px' }}>
              <input
                type="checkbox"
                checked={layer.visible}
                onChange={() => toggleLayerVisibility(layer.id)}
              />
              {layer.name}
            </label>
            <input
              type="color"
              value={layer.color}
              onChange={(e) => updateLayerColor(layer.id, e.target.value)}
              style={{ width: isMobile ? '24px' : '30px', height: isMobile ? '16px' : '20px', marginLeft: '8px' }}
            />
          </div>
        ))}
      </div>
      
      {currentTool === 'furniture' && (
        <div className="furniture-type-selector" style={{ 
          padding: '8px', 
          border: '1px solid #ddd', 
          borderRadius: '4px', 
          marginTop: '8px',
          backgroundColor: '#f9f9f9'
        }}>
          <label style={{ fontSize: isMobile ? '12px' : '14px' }}>Furniture Type: 
            <select value={furnitureType} onChange={(e) => setFurnitureType(e.target.value as any)}>
              <option value="desk">Desk</option>
              <option value="chair">Chair</option>
              <option value="bed">Bed</option>
              <option value="sofa">Sofa</option>
            </select>
          </label>
        </div>
      )}
      
      {selectedElement && (
        <div className="element-properties-panel" style={{ 
          padding: '12px', 
          border: '1px solid #ddd', 
          borderRadius: '4px', 
          marginTop: '8px',
          backgroundColor: '#f9f9f9',
          maxHeight: isMobile ? '200px' : 'auto',
          overflowY: 'auto'
        }}>
          <h4 style={{ fontSize: isMobile ? '14px' : '16px' }}>Element Properties</h4>
          {selectedElement.elementMeta?.type === 'door' && (
            <div>
              <label style={{ fontSize: isMobile ? '12px' : '14px' }}>Type: 
                <select value={selectedElement.elementMeta.properties.doorType} 
                        onChange={(e) => {
                          if (selectedElement.elementMeta) {
                            selectedElement.elementMeta.properties.doorType = e.target.value;
                            fabricCanvasRef.current?.requestRenderAll();
                            // 保存到历史记录
                            saveToHistory();
                          }
                        }}>
                  <option value="standard">Standard</option>
                  <option value="sliding">Sliding</option>
                  <option value="double">Double</option>
                </select>
              </label>
            </div>
          )}
          {selectedElement.elementMeta?.type === 'window' && (
            <div>
              <label style={{ fontSize: isMobile ? '12px' : '14px' }}>Type: 
                <select value={selectedElement.elementMeta.properties.windowType} 
                        onChange={(e) => {
                          if (selectedElement.elementMeta) {
                            selectedElement.elementMeta.properties.windowType = e.target.value;
                            fabricCanvasRef.current?.requestRenderAll();
                            // 保存到历史记录
                            saveToHistory();
                          }
                        }}>
                  <option value="standard">Standard</option>
                  <option value="bay">Bay</option>
                  <option value="casement">Casement</option>
                </select>
              </label>
            </div>
          )}
          {selectedElement.elementMeta?.type === 'furniture' && (
            <div>
              <label style={{ fontSize: isMobile ? '12px' : '14px' }}>Type: 
                <select value={selectedElement.elementMeta.properties.furnitureType} 
                        onChange={(e) => {
                          if (selectedElement.elementMeta) {
                            selectedElement.elementMeta.properties.furnitureType = e.target.value;
                            fabricCanvasRef.current?.requestRenderAll();
                            // 保存到历史记录
                            saveToHistory();
                          }
                        }}>
                  <option value="desk">Desk</option>
                  <option value="chair">Chair</option>
                  <option value="bed">Bed</option>
                  <option value="sofa">Sofa</option>
                </select>
              </label>
            </div>
          )}
          <div style={{ marginTop: '8px' }}>
            <button onClick={() => {
              fabricCanvasRef.current?.remove(selectedElement);
              setSelectedElement(null);
              // 保存到历史记录
              saveToHistory();
            }} style={{ fontSize: isMobile ? '12px' : '14px', padding: isMobile ? '4px 8px' : '6px 12px' }}>
              Delete Element
            </button>
          </div>
        </div>
      )}
      
      <canvas 
        ref={canvasRef} 
        style={{ 
          border: '1px solid #ddd', 
          marginTop: '8px',
          width: '100%',
          height: isMobile ? '400px' : '600px',
          minHeight: '300px'
        }}
      />
    </div>
  );
};

export default FabricView;