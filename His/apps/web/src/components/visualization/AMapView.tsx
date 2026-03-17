import React, { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { Spin, Alert } from 'antd';
import type { Campus, Building } from '@/types/property';

interface AMapViewProps {
  campus?: Campus | null;
  buildings?: Building[];
  onCampusClick?: (campusId: number) => void;
  onBuildingClick?: (buildingId: number) => void;
}

const AMapView: React.FC<AMapViewProps> = ({ campus, onCampusClick, onBuildingClick }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const initMap = async () => {
      try {
        if (!mapContainer.current) return;

        const AMap = await AMapLoader.load({
          key: import.meta.env.VITE_AMAP_API_KEY || '',
          version: '2.0',
          plugins: ['AMap.Marker', 'AMap.InfoWindow'],
        });

        if (!mounted) return;

        // 默认中心点：石家庄
        const defaultCenter = [114.5149, 38.0428];
        
        // 创建地图实例
        mapInstance.current = new AMap.Map(mapContainer.current, {
          zoom: 14,
          center: defaultCenter,
          viewMode: '3D',
        });

        // 添加 Campus 标注
        const campusData = campus as any;
        if (campus && campusData.latitude && campusData.longitude) {
          const center = [campusData.longitude, campusData.latitude];
          
          // 更新地图中心点
          mapInstance.current.setCenter(center);
          mapInstance.current.setZoom(15);
          
          const marker = new AMap.Marker({
            position: center,
            title: campus.name,
          });

          if (onCampusClick) {
            marker.on('click', () => onCampusClick(campus.id));
          }

          marker.setMap(mapInstance.current);
          
          // 添加信息窗口
          const infoWindow = new AMap.InfoWindow({
            content: `<div style="padding: 8px;"><strong>${campus.name}</strong></div>`,
            offset: new AMap.Pixel(0, -30),
          });
          
          marker.on('click', () => {
            infoWindow.open(mapInstance.current, center);
          });
        }

        setLoading(false);
      } catch (err: any) {
        console.error('AMap init error:', err);
        setError(err.message || '地图加载失败');
        setLoading(false);
      }
    };

    initMap();

    return () => {
      mounted = false;
      if (mapInstance.current) {
        mapInstance.current.destroy();
      }
    };
  }, [campus, onCampusClick, onBuildingClick]);

  if (error) {
    return <Alert message="地图加载失败" description={error} type="error" showIcon />;
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1000,
        }}>
          <Spin tip="地图加载中..." size="large" />
        </div>
      )}
      <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};

export default AMapView;
