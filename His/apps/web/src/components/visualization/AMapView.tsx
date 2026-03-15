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

const AMapView: React.FC<AMapViewProps> = ({
  campus,
  buildings,
  onCampusClick,
  onBuildingClick,
}) => {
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
          key: import.meta.env.VITE_AMAP_API_KEY,
          version: '2.0',
          plugins: ['AMap.Marker', 'AMMap.InfoWindow'],
        });

        if (!mounted) return;

        // 创建地图实例
        mapInstance.current = new AMap.Map(mapContainer.current, {
          zoom: 12,
          center: [116.4074, 39.9042], // 北京
          viewMode: '3D',
        });

        // 添加 Campus/Building 标注
        if (campus && campus.latitude && campus.longitude) {
          const marker = new AMap.Marker({
            position: [campus.longitude, campus.latitude],
            title: campus.name,
          });

          if (onCampusClick) {
            marker.on('click', () => onCampusClick(campus.id));
          }

          marker.setMap(mapInstance.current);
        }

        // 添加楼栋标注
        if (buildings && buildings.length > 0) {
          buildings.forEach(building => {
            // TODO: 需要楼栋的经纬度数据
            // const marker = new AMap.Marker({...});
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
  }, [campus, buildings]);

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
