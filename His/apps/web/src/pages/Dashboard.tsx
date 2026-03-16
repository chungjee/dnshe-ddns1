import React, { useState, useEffect } from 'react';
import { Spin, Alert, message } from 'antd';
import { campusService, roomService } from '@/services';
import { visualizationService } from '@/services/visualization';
import type { Campus, Room, VisualizationData, PlanElement, PlanRegion } from '@/types/property';
import SVGView from '@/components/visualization/SVGView';
import MapView from '@/components/visualization/MapView';
import AMapView from '@/components/visualization/AMapView';
import FabricView from '@/components/visualization/FabricView';
import ViewSwitcher from '@/components/visualization/ViewSwitcher';
import ImportDialog from '@/components/visualization/ImportDialog';
import FabricErrorBoundary from '@/components/visualization/FabricErrorBoundary';
import EmptyState from '@/components/visualization/EmptyState';
import axios from 'axios';

const Dashboard: React.FC = () => {
  // 当前视图层级 - 保留用于 MapView
  const [currentLevel] = useState<'campus' | 'building' | 'floor' | 'room'>('campus');
  
  // 当前选中的实体
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  
  // 可视化数据
  const [visualizationData, setVisualizationData] = useState<VisualizationData | null>(null);
  const [planElements, setPlanElements] = useState<PlanElement[]>([]);
  const [planRegions, setPlanRegions] = useState<PlanRegion[]>([]);
  
  // 视图模式 - 默认 SVG
  const [viewMode, setViewMode] = useState<'amap' | 'offline' | 'svg' | 'fabric'>('svg');
  
  // 导入对话框
  const [importVisible, setImportVisible] = useState(false);
  
  // 加载状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 重新加载可视化数据
  const reloadVisualizationData = async () => {
    if (!selectedCampus) return;
    
    try {
      setLoading(true);
      const vizData = await visualizationService.getVisualizationData('campus', selectedCampus.id);
      setVisualizationData(vizData);
      setViewMode('svg');
      
      if (vizData.id) {
        const [elements, regions] = await Promise.all([
          visualizationService.getPlanElements(vizData.id),
          visualizationService.getPlanRegions(vizData.id)
        ]);
        setPlanElements(elements);
        setPlanRegions(regions);
        message.success('可视化数据加载成功');
      }
    } catch (err: any) {
      console.warn('Failed to load visualization data:', err);
    } finally {
      setLoading(false);
    }
  };

  // 上传 SVG 文件（使用 FormData）
  const uploadSvgFile = async (data: {
    format: string;
    file: File;
    targetType: string;
    targetId: number;
    options?: any;
  }) => {
    try {
      setLoading(true);
      
      // 创建 FormData
      const formData = new FormData();
      formData.append('file', data.file);
      formData.append('targetType', data.targetType);
      formData.append('targetId', data.targetId.toString());
      if (data.options?.scale) formData.append('scale', data.options.scale.toString());
      if (data.options?.offsetX) formData.append('offsetX', data.options.offsetX.toString());
      if (data.options?.offsetY) formData.append('offsetY', data.options.offsetY.toString());

      // 调用上传 API
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/v1/visualization/upload',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      message.success('SVG 文件上传成功！');
      
      // 重新加载可视化数据
      await reloadVisualizationData();
      
      return true;
    } catch (error: any) {
      console.error('Upload error:', error);
      const errorMsg = error.response?.data?.message || error.message || '上传失败';
      message.error(errorMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // 获取校区列表并选择第一个
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        const response = await campusService.findAll({ page: 1, limit: 10 });
        if (response.data && response.data.length > 0) {
          const campus = response.data[0];
          setSelectedCampus(campus);
          
          // 尝试加载校区的可视化数据
          try {
            const vizData = await visualizationService.getVisualizationData('campus', campus.id);
            setVisualizationData(vizData);
            // 根据数据选择视图模式 - 优先 SVG
            setViewMode('svg'); // 默认 SVG 模式
              
            if (vizData.id) {
              const [elements, regions] = await Promise.all([
                visualizationService.getPlanElements(vizData.id),
                visualizationService.getPlanRegions(vizData.id)
              ]);
              setPlanElements(elements);
              setPlanRegions(regions);
            }
          } catch (vizError) {
            console.warn('Failed to load visualization data:', vizError);
          }
        }
      } catch (err) {
        setError('加载校区数据失败');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    loadInitialData();
  }, []);

  const handleRoomClick = async (roomId: number) => {
    try {
      setLoading(true);
      const room = await roomService.findOne(roomId);
      setSelectedRoom(room);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 渲染视图
  const renderVisualization = () => {
    if (viewMode === 'amap') {
      return (
        <AMapView
          campus={selectedCampus}
          onCampusClick={() => {}}
        />
      );
    } else if (viewMode === 'offline') {
      return (
        <MapView
          currentLevel={currentLevel}
          campus={selectedCampus || undefined}
          rooms={selectedRoom ? [selectedRoom] : undefined}
          onCampusClick={() => {}}
          onBuildingClick={() => {}}
          onFloorClick={() => {}}
          onRoomClick={handleRoomClick}
        />
      );
    } else if (viewMode === 'svg') {
      if (!visualizationData || !planElements || planElements.length === 0) {
        return (
          <EmptyState
            message="暂无可视化数据"
            description="请先导入楼层平面图或配置校区信息"
            onImport={() => setImportVisible(true)}
            onConfig={() => {}}
          />
        );
      }
      return (
        <SVGView
          data={visualizationData}
          elements={planElements}
          regions={planRegions}
          onRoomClick={handleRoomClick}
        />
      );
    } else if (viewMode === 'fabric') {
      return (
        <FabricView
          planId={visualizationData?.id || 0}
          width={800}
          height={600}
        />
      );
    }
  };

  return (
    <div style={{ padding: '24px', minHeight: 'calc(100vh - 60px)' }}>
      {/* 可视化区域 */}
      {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}
      
      <div style={{ position: 'relative' }}>
        {/* 视图切换器 - 右上角 */}
        {visualizationData && (
          <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 100 }}>
            <ViewSwitcher viewMode={viewMode} onChange={setViewMode} />
          </div>
        )}

        <div style={{ height: 'calc(100vh - 120px)', border: '1px solid #e8e8e8', borderRadius: 4, overflow: 'hidden' }}>
          <FabricErrorBoundary>
            {loading ? <Spin size="large" tip="加载中..." /> : renderVisualization()}
          </FabricErrorBoundary>
        </div>
      </div>

      {/* 导入对话框 */}
      <ImportDialog
        open={importVisible}
        onClose={() => setImportVisible(false)}
        format={'svg'}
        onImport={async (data) => {
          console.log('Import data:', data);
          
          // 检查 targetId 是否存在
          if (!data.targetId) {
            message.error('请选择要绑定的 ID');
            return;
          }
          
          // 调用上传 API
          const success = await uploadSvgFile({
            ...data,
            targetId: data.targetId,
          });
          
          if (success) {
            setImportVisible(false);
          }
        }}
      />
    </div>
  );
};

export default Dashboard;
