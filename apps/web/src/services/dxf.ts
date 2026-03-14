/**
 * DXF 解析服务 API 客户端
 */
import { apiClient } from '@/services/api';

interface DXFUploadResponse {
  success: boolean;
  file_id: string;
  filename: string;
  stored_filename: string;
  file_path: string;
}

interface DXFParseResponse {
  success: boolean;
  file_info: {
    dxf_version: string;
    units: string;
  };
  layers: Array<{
    name: string;
    color: number | null;
    linetype: string | null;
  }>;
  elements: {
    walls: any[];
    doors: any[];
    windows: any[];
    rooms: any[];
    annotations: any[];
    other: any[];
  };
  blocks: Array<{
    name: string;
    base_point: number[];
  }>;
  file_id: string;
  filename: string;
  stored_filename: string;
  file_path: string;
}

class DxfService {
  private static baseUrl = 'http://localhost:5000';

  /**
   * 上传 DXF 文件
   */
  static async uploadFile(file: File): Promise<DXFUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${this.baseUrl}/upload`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * 解析 DXF 文件
   */
  static async parseDxf(file: File): Promise<DXFParseResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${this.baseUrl}/parse`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`Parse failed: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * 根据文件路径解析 DXF
   */
  static async parseDxfByPath(filePath: string): Promise<DXFParseResponse> {
    const response = await apiClient.post(`${this.baseUrl}/parse-by-path`, {
      file_path: filePath
    });
    
    return response.data;
  }

  /**
   * 获取文件信息
   */
  static async getFileInfo(fileId: string): Promise<any> {
    const response = await apiClient.get(`${this.baseUrl}/files/${fileId}`);
    return response.data;
  }

  /**
   * 健康检查
   */
  static async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await apiClient.get(`${this.baseUrl}/health`);
    return response.data;
  }
}

export default DxfService;