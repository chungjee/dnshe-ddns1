/**
 * 导出服务增强
 */
import { fabric } from 'fabric';

class ExportService {
  /**
   * 导出为SVG文件
   */
  static exportToSvg(canvas: fabric.Canvas, filename: string = 'floor_plan.svg'): void {
    const svgString = canvas.toSVG({
      // 保持原始尺寸
      scaleX: 1,
      scaleY: 1,
      // 包含背景
      backgroundColor: canvas.backgroundColor as string,
      // 保留元素元数据
      customAttributes: (obj: fabric.Object) => {
        if (obj.elementMeta) {
          return {
            'data-element-type': obj.elementMeta.type,
            'data-element-id': obj.elementMeta.id.toString(),
            'data-source': obj.elementMeta.source
          };
        }
        return {};
      }
    });

    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    this.downloadFile(blob, filename);
  }

  /**
   * 导出为PNG文件
   */
  static exportToPng(canvas: fabric.Canvas, filename: string = 'floor_plan.png'): void {
    const dataUrl = canvas.toDataURL({ 
      format: 'png',
      multiplier: 2, // 高分辨率导出
      quality: 1.0
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * 导出为JPEG文件
   */
  static exportToJpeg(canvas: fabric.Canvas, filename: string = 'floor_plan.jpg'): void {
    const dataUrl = canvas.toDataURL({ 
      format: 'jpeg',
      multiplier: 2,
      quality: 0.95
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * 下载文件
   */
  private static downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
}

export default ExportService;