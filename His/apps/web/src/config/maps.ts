// 地图配置
export interface MapConfig {
  amapApiKey: string;
  amapSecurityCode?: string;
  defaultCenter: [number, number];
  defaultZoom: number;
}

export const mapConfig: MapConfig = {
  amapApiKey: import.meta.env.VITE_AMAP_API_KEY || '',
  amapSecurityCode: import.meta.env.VITE_AMAP_SECURITY_CODE || '',
  defaultCenter: [39.9042, 116.4074], // 北京
  defaultZoom: 12,
};

// 导入格式支持
export type ImportFormat = 'svg' | 'geojson' | 'dxf' | 'image';

export const importFormats: { value: ImportFormat; label: string; accept: string }[] = [
  { value: 'svg', label: 'SVG 户型图', accept: '.svg' },
  { value: 'geojson', label: 'GeoJSON', accept: '.geojson,.json' },
  { value: 'dxf', label: 'DXF 图纸', accept: '.dxf' },
  { value: 'image', label: '图片', accept: '.png,.jpg,.jpeg' },
];
