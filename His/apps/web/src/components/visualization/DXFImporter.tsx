import React, { useState } from 'react';
import DxfService from '@/services/dxf';
import { dxfResultToPlanData, dxfElementToFabricObject } from '@/utils/dxf-converter';
import { fabric } from 'fabric';

// 文件大小限制 (50MB)
const MAX_FILE_SIZE = 50 * 1024 * 1024;
// 允许的文件类型
const ALLOWED_FILE_TYPES = ['application/octet-stream', 'application/dxf', 'text/plain'];

interface DXFImporterProps {
  onImportSuccess?: (elements: any[], regions: any[]) => void;
  onFabricObjectsImport?: (objects: fabric.Object[]) => void;
}

const DXFImporter: React.FC<DXFImporterProps> = ({ 
  onImportSuccess, 
  onFabricObjectsImport 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ filename: string; size: number } | null>(null);

  const validateFile = (file: File): string | null => {
    // 验证文件扩展名
    if (!file.name.toLowerCase().endsWith('.dxf')) {
      return '只允许上传DXF文件';
    }

    // 验证文件大小
    if (file.size > MAX_FILE_SIZE) {
      return `文件大小不能超过 ${(MAX_FILE_SIZE / 1024 / 1024).toFixed(0)}MB`;
    }

    // 验证文件类型（如果可用）
    if (file.type && !ALLOWED_FILE_TYPES.includes(file.type)) {
      return '不支持的文件类型';
    }

    return null;
  };

  const sanitizeFilename = (filename: string): string => {
    // 移除潜在的危险字符
    return filename
      .replace(/[<>:"|?*]/g, '_') // 移除Windows不允许的字符
      .replace(/[/\\]/g, '_') // 移除路径分隔符
      .replace(/\.\./g, '') // 移除目录遍历
      .substring(0, 255); // 限制文件名长度
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 验证文件
    const validationError = validateFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setFileInfo({ filename: sanitizeFilename(file.name), size: file.size });

    try {
      // 解析DXF文件
      const result = await DxfService.parseDxf(file);
      
      if (!(result as any).success) {
        throw new Error((result as any).error || '解析失败');
      }

      // 转换为Plan数据
      const { elements, regions } = dxfResultToPlanData(result);
      onImportSuccess?.(elements, regions);

      // 转换为Fabric对象（如果需要）
      if (onFabricObjectsImport) {
        const fabricObjects: fabric.Object[] = [];
        
        // 处理所有元素
        const allElements = [
          ...result.elements.walls,
          ...result.elements.doors,
          ...result.elements.windows,
          ...result.elements.rooms,
          ...result.elements.other
        ];
        
        allElements.forEach(element => {
          const fabricObj = dxfElementToFabricObject(element);
          if (fabricObj) {
            fabricObjects.push(fabricObj);
          }
        });
        
        onFabricObjectsImport(fabricObjects);
      }

    } catch (error: any) {
      console.error('DXF import error:', error);
      setUploadError(error.message || '文件导入失败');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    setFileInfo(null);
    setUploadError(null);
  };

  return (
    <div className="dxf-importer" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}>
      <h4>DXF 文件导入</h4>
      
      <input
        type="file"
        accept=".dxf"
        onChange={handleFileChange}
        disabled={isUploading}
        style={{ marginBottom: '8px' }}
      />
      
      {isUploading && (
        <div style={{ color: '#1890ff' }}>正在解析文件...</div>
      )}
      
      {uploadError && (
        <div style={{ color: '#ff4d4f', marginTop: '8px' }}>{uploadError}</div>
      )}
      
      {fileInfo && (
        <div style={{ marginTop: '8px' }}>
          <div>文件名: {fileInfo.filename}</div>
          <div>大小: {(fileInfo.size / 1024).toFixed(2)} KB</div>
          <button 
            onClick={handleClear}
            style={{ marginTop: '8px', fontSize: '12px' }}
          >
            清除
          </button>
        </div>
      )}
    </div>
  );
};

export default DXFImporter;