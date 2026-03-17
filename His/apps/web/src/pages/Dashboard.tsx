import React, { useState, useEffect } from 'react';
import { Spin, Alert, message } from 'antd';
import { campusService } from '@/services';
import { visualizationService } from '@/services/visualization';
import type { Campus, VisualizationData, PlanElement, PlanRegion } from '@/types/property';
import EmptyState from '@/components/visualization/EmptyState';
import ImportDialog from '@/components/visualization/ImportDialog';
import SVGView from '@/components/visualization/SVGView';
import MapView from '@/components/visualization/MapView';
import AMapView from '@/components/visualization/AMapView';
import ViewSwitcher from '@/components/visualization/ViewSwitcher';

const Dashboard: React.FC = () => {
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [importVisible, setImportVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // 可视化数据
  const [visualizationData, setVisualizationData] = useState<VisualizationData | null>(null);
  const [planElements, setPlanElements] = useState<PlanElement[]>([]);
  const [planRegions, setPlanRegions] = useState<PlanRegion[]>([]);
  const [viewMode, setViewMode] = useState<'amap' | 'offline' | 'svg' | 'fabric'>('svg');

  // 加载可视化数据
  const loadVisualizationData = async (campusId: number) => {
    try {
      const vizData = await visualizationService.getVisualizationData('campus', campusId);
      if (vizData) {
        setVisualizationData(vizData);
        setViewMode('svg');
        if (vizData.id) {
          const elements = await visualizationService.getPlanElements(vizData.id);
          const regions = await visualizationService.getPlanRegions(vizData.id);
          setPlanElements(elements as any);
          setPlanRegions(regions as any);
        }
      }
    } catch (vizError) {
      console.warn('Failed to load visualization data:', vizError);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        const response = await campusService.findAll({ page: 1, limit: 10 });
        if (response.data && response.data.length > 0) {
          const campus = response.data[0];
          setSelectedCampus(campus);
          await loadVisualizationData(campus.id);
        }
      } catch (err) {
        setError('加载校区数据失败');
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);

  const handleImport = async (data: {
    format: string;
    file: File;
    targetType: string;
    targetId: number;
    options?: any;
  }) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        message.error('未登录，请先登录');
        return false;
      }

      await visualizationService.uploadSvgFile(
        data.file,
        data.targetType,
        data.targetId,
        data.options
      );

      message.success('SVG 文件上传成功！');
      await loadVisualizationData(data.targetId);
      return true;
    } catch (error: any) {
      if (error.response?.status === 401) {
        message.error('认证失败，请重新登录');
      } else {
        message.error(error.response?.data?.message || '上传失败');
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  // 渲染可视化视图
  const renderVisualization = () => {
    if (viewMode === 'svg') {
      if (visualizationData && (planElements.length > 0 || visualizationData.svgContent)) {
        return (
          <SVGView
            data={visualizationData}
            elements={planElements}
            regions={planRegions}
            onRoomClick={() => {}}
          />
        );
      }
      return null;
    } else if (viewMode === 'offline') {
      return (
        <MapView
          currentLevel="campus"
          campus={selectedCampus || undefined}
          onCampusClick={() => {}}
          onBuildingClick={() => {}}
          onFloorClick={() => {}}
          onRoomClick={() => {}}
        />
      );
    } else if (viewMode === 'amap') {
      return (
        <AMapView
          campus={selectedCampus}
          onCampusClick={() => {}}
        />
      );
    }
    return null;
  };

  // 没有可视化数据时显示空状态
  if (!visualizationData && !loading && !error) {
    return (
      <div style={{ padding: '24px', minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <EmptyState
          message="暂无可视化数据"
          description="请先导入楼层平面图或配置校区信息"
          onImport={() => setImportVisible(true)}
        />
        <ImportDialog
          open={importVisible}
          onClose={() => setImportVisible(false)}
          format={'svg'}
          onImport={async (data) => {
            if (!data.targetId) {
              message.error('请选择要绑定的 ID');
              return;
            }
            const success = await handleImport({ ...data, targetId: data.targetId });
            if (success) {
              setImportVisible(false);
            }
          }}
        />
      </div>
    );
  }

  // 有可视化数据时直接渲染
  return (
    <div style={{ padding: '24px', height: 'calc(100vh - 60px)' }}>
      {/* 加载状态 */}
      {loading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(255, 255, 255, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <Spin size="large" tip="加载中..." />
        </div>
      )}

      {/* 错误提示 */}
      {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}

      {/* 可视化视图容器 */}
      <div style={{ height: '100%', border: '1px solid #e8e8e8', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
        {/* 视图切换器 */}
        {visualizationData && (
          <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 1000 }}>
            <ViewSwitcher viewMode={viewMode} onChange={setViewMode} />
          </div>
        )}
        
        {/* 可视化视图 */}
        <div style={{ height: '100%' }}>
          {renderVisualization()}
        </div>
      </div>

      {/* 导入对话框 */}
      <ImportDialog
        open={importVisible}
        onClose={() => setImportVisible(false)}
        format={'svg'}
        onImport={async (data) => {
          if (!data.targetId) {
            message.error('请选择要绑定的 ID');
            return;
          }
          const success = await handleImport({ ...data, targetId: data.targetId });
          if (success) {
            setImportVisible(false);
          }
        }}
      />
    </div>
  );
};

export default Dashboard;
