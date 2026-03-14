import { fabric } from 'fabric';

/**
 * 尺寸标注工具
 */
export class DimensionTool {
  private canvas: fabric.Canvas;
  private dimensionObjects: fabric.Object[] = [];
  
  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas;
  }
  
  /**
   * 为墙体添加尺寸标注
   */
  addWallDimension(wall: fabric.Line): void {
    if (!wall.x1 || !wall.y1 || !wall.x2 || !wall.y2) return;
    
    const length = Math.sqrt(
      Math.pow(wall.x2 - wall.x1, 2) + 
      Math.pow(wall.y2 - wall.y1, 2)
    );
    
    // 创建尺寸文本
    const text = new fabric.Text(`${length.toFixed(0)}px`, {
      fontSize: 12,
      fill: '#666',
      textAlign: 'center',
      selectable: false,
      evented: false,
      elementMeta: {
        type: 'dimension',
        source: 'wall'
      }
    });
    
    // 计算文本位置（墙体中点偏移）
    const midX = (wall.x1 + wall.x2) / 2;
    const midY = (wall.y1 + wall.y2) / 2;
    
    // 根据墙体角度调整文本位置
    const angle = Math.atan2(wall.y2 - wall.y1, wall.x2 - wall.x1);
    const offsetX = Math.cos(angle + Math.PI/2) * 15;
    const offsetY = Math.sin(angle + Math.PI/2) * 15;
    
    text.set({
      left: midX + offsetX - text.width! / 2,
      top: midY + offsetY - text.height! / 2
    });
    
    this.canvas.add(text);
    this.dimensionObjects.push(text);
  }
  
  /**
   * 为房间添加尺寸标注
   */
  addRoomDimensions(room: fabric.Rect): void {
    if (!room.width || !room.height) return;
    
    // 宽度标注
    const widthText = new fabric.Text(`${room.width}px`, {
      fontSize: 12,
      fill: '#666',
      textAlign: 'center',
      selectable: false,
      evented: false,
      elementMeta: {
        type: 'dimension',
        source: 'room-width'
      }
    });
    
    widthText.set({
      left: room.left + room.width / 2 - widthText.width! / 2,
      top: room.top + room.height + 10
    });
    
    // 高度标注
    const heightText = new fabric.Text(`${room.height}px`, {
      fontSize: 12,
      fill: '#666',
      textAlign: 'center',
      selectable: false,
      evented: false,
      elementMeta: {
        type: 'dimension',
        source: 'room-height'
      }
    });
    
    // 旋转90度
    heightText.set({
      left: room.left - heightText.height! / 2 - 20,
      top: room.top + room.height / 2 - heightText.width! / 2,
      angle: -90
    });
    
    this.canvas.add(widthText, heightText);
    this.dimensionObjects.push(widthText, heightText);
  }
  
  /**
   * 清除所有尺寸标注
   */
  clearDimensions(): void {
    this.dimensionObjects.forEach(obj => {
      this.canvas.remove(obj);
    });
    this.dimensionObjects = [];
  }
  
  /**
   * 切换尺寸标注显示
   */
  toggleDimensions(): void {
    if (this.dimensionObjects.length > 0) {
      this.clearDimensions();
    } else {
      this.generateAllDimensions();
    }
  }
  
  /**
   * 生成所有元素的尺寸标注
   */
  generateAllDimensions(): void {
    this.clearDimensions();
    
    this.canvas.getObjects().forEach((obj: fabric.Object) => {
      if (obj.elementMeta) {
        if (obj.elementMeta.type === 'wall' && obj instanceof fabric.Line) {
          this.addWallDimension(obj);
        } else if (obj.elementMeta.type === 'room' && obj instanceof fabric.Rect) {
          this.addRoomDimensions(obj);
        }
      }
    });
  }
}