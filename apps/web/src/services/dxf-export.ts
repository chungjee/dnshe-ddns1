/**
 * DXF 导出服务
 */
import { apiClient } from '@/services/api';

interface DxfExportRequest {
  elements: any[];
  regions: any[];
  fileName: string;
}

class DxfExportService {
  /**
   * 导出为DXF文件
   */
  static async exportToDxf(elements: any[], regions: any[], fileName: string = 'floor_plan.dxf'): Promise<Blob> {
    const exportData: DxfExportRequest = {
      elements,
      regions,
      fileName
    };

    try {
      // 调用后端API生成DXF文件
      const response = await apiClient.post('/visualization/dxf/export', exportData, {
        responseType: 'blob'
      });

      return response.data;
    } catch (error) {
      console.error('DXF export failed:', error);
      throw new Error('Failed to export DXF file');
    }
  }

  /**
   * 下载DXF文件
   */
  static downloadDxfFile(blob: Blob, filename: string): void {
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

export default DxfExportService;