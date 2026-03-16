import React, { useState, useEffect } from 'react';
import { Card, Spin, Alert } from 'antd';
import { campusService, roomService } from '@/services';
import { visualizationService } from '@/services/visualization';
import type { Campus, Building, Floor, Room, VisualizationData, PlanElement, PlanRegion } from '@/types/property';
import SVGView from '@/components/visualization/SVGView';
import MapView from '@/components/visualization/MapView';
import AMapView from '@/components/visualization/AMapView';
import FabricView from '@/components/visualization/FabricView';
import ViewSwitcher from '@/components/visualization/ViewSwitcher';
import ImportDialog from '@/components/visualization/ImportDialog';
import FabricErrorBoundary from '@/components/visualization/FabricErrorBoundary';
import EmptyState from '@/components/visualization/EmptyState';
import { HomeOutlined, TeamOutlined, FileTextOutlined, ToolOutlined } from '@ant-design/icons';

const Dashboard: React.FC = () => {
  // 当前视图层级
  const [currentLevel, setCurrentLevel] = useState<'campus' | 'building' | 'floor' | 'room'>('campus');
  
  // 当前选中的实体
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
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

  // 统计卡片数据
  const stats = {
    totalRooms: 1268,
    occupiedRooms: 856,
    activeContracts: 234,
    pendingRepairs: 12,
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
          setCurrentLevel('campus');
          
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
      setCurrentLevel('room');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 返回校区层级
  const goBackToCampus = () => {
    setSelectedBuilding(null);
    setSelectedFloor(null);
    setSelectedRoom(null);
    setCurrentLevel('campus');
  };

  // 返回楼栋层级
  const goBackToBuilding = () => {
    setSelectedFloor(null);
    setSelectedRoom(null);
    setCurrentLevel('building');
  };

  // 返回楼层层级
  const goBackToFloor = () => {
    setSelectedRoom(null);
    setCurrentLevel('floor');
  };

  // 渲染视图
  const renderVisualization = () => {
    if (viewMode === 'amap') {
      return (
        <AMapView
          campus={selectedCampus}
          buildings={selectedBuilding ? [selectedBuilding] : undefined}
          onCampusClick={goBackToCampus}
          onBuildingClick={goBackToBuilding}
        />
      );
    } else if (viewMode === 'offline') {
      return (
        <MapView
          currentLevel={currentLevel}
          campus={selectedCampus || undefined}
          buildings={selectedBuilding ? [selectedBuilding] : undefined}
          floors={selectedFloor ? [selectedFloor] : undefined}
          rooms={selectedRoom ? [selectedRoom] : undefined}
          onCampusClick={goBackToCampus}
          onBuildingClick={goBackToBuilding}
          onFloorClick={goBackToFloor}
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
      <Card style={{ marginBottom: 16 }}>
        {/* 统计卡片 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          <div style={{ padding: 16, background: '#e6f7ff', borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <HomeOutlined style={{ fontSize: 24, color: '#1890ff' }} />
              <div>
                <div style={{ color: '#666', fontSize: 14 }}>总房间数</div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>{stats.totalRooms}</div>
                <div style={{ fontSize: 12, color: '#999' }}>间</div>
              </div>
            </div>
          </div>
          <div style={{ padding: 16, background: '#f6ffed', borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <TeamOutlined style={{ fontSize: 24, color: '#52c41a' }} />
              <div>
                <div style={{ color: '#666', fontSize: 14 }}>已入住房间</div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>{stats.occupiedRooms}</div>
                <div style={{ fontSize: 12, color: '#999' }}>间</div>
              </div>
            </div>
          </div>
          <div style={{ padding: 16, background: '#fff7e6', borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <FileTextOutlined style={{ fontSize: 24, color: '#faad14' }} />
              <div>
                <div style={{ color: '#666', fontSize: 14 }}>有效合同</div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>{stats.activeContracts}</div>
                <div style={{ fontSize: 12, color: '#999' }}>份</div>
              </div>
            </div>
          </div>
          <div style={{ padding: 16, background: '#fff1f0', borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ToolOutlined style={{ fontSize: 24, color: '#f5222d' }} />
              <div>
                <div style={{ color: '#666', fontSize: 14 }}>待处理报修</div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#f5222d' }}>{stats.pendingRepairs}</div>
                <div style={{ fontSize: 12, color: '#999' }}>单</div>
              </div>
            </div>
          </div>
        </div>

        {/* 可视化区域 */}
        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}
        
        <div style={{ position: 'relative' }}>
          {/* 视图切换器 - 右上角 */}
          {visualizationData && (
            <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 100 }}>
              <ViewSwitcher viewMode={viewMode} onChange={setViewMode} />
            </div>
          )}

          <div style={{ height: '600px', border: '1px solid #e8e8e8', borderRadius: 4, overflow: 'hidden' }}>
            <FabricErrorBoundary>
              {loading ? <Spin size="large" tip="加载中..." /> : renderVisualization()}
            </FabricErrorBoundary>
          </div>
        </div>
      </Card>

      {/* 导入对话框 */}
      <ImportDialog
        open={importVisible}
        onClose={() => setImportVisible(false)}
        format={'svg'}
        onImport={async (data: any) => {
          console.log('Import data:', data);
          setImportVisible(false);
        }}
      />
    </div>
  );
};

export default Dashboard;
