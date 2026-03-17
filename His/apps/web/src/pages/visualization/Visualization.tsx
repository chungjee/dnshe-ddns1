import React, { useState, useEffect } from 'react'
import { Card, Button, Spin, Alert, Space } from 'antd'
import { campusService, buildingService, floorService, roomService } from '../../services'
import { visualizationService } from '../../services/visualization'
import type { Campus, Building, Floor, Room, VisualizationData, PlanElement, PlanRegion } from '../../types/property'
import SVGView from '../../components/visualization/SVGView'
import MapView from '../../components/visualization/MapView'
import AMapView from '../../components/visualization/AMapView'
import FabricView from '../../components/visualization/FabricView'
import ViewSwitcher from '../../components/visualization/ViewSwitcher'
import ImportDialog from '../../components/visualization/ImportDialog'
import NavigationBreadcrumbs from '../../components/visualization/NavigationBreadcrumbs'
import FabricErrorBoundary from '../../components/visualization/FabricErrorBoundary'


const Visualization: React.FC = () => {
  // 当前视图层级
  const [currentLevel, setCurrentLevel] = useState<'campus' | 'building' | 'floor' | 'room'>('campus')
  
  // 当前选中的实体
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null)
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null)
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  
  // 可视化数据
  const [visualizationData, setVisualizationData] = useState<VisualizationData | null>(null)
  const [planElements, setPlanElements] = useState<PlanElement[]>([])
  const [planRegions, setPlanRegions] = useState<PlanRegion[]>([])
  
  // 视图模式
  const [viewMode, setViewMode] = useState<'amap' | 'offline' | 'svg' | 'fabric'>('amap')
  
  // 导入对话框
  const [importVisible, setImportVisible] = useState(false)
  
  // 加载状态
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 获取校区列表并选择第一个
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true)
        const response = await campusService.findAll({ page: 1, limit: 10 })
        if (response.data && response.data.length > 0) {
          const campus = response.data[0]
          setSelectedCampus(campus)
          setCurrentLevel('campus')
          
          // 尝试加载校区的可视化数据
          try {
            const vizData = await visualizationService.getVisualizationData('campus', campus.id)
            if (vizData) {
              setVisualizationData(vizData)
              const mode = vizData.viewMode === 'map' ? 'offline' : vizData.viewMode === 'both' ? 'svg' : 'amap'
              setViewMode(mode as any)
              if (vizData.id) {
                const elements = await visualizationService.getPlanElements(vizData.id)
                const regions = await visualizationService.getPlanRegions(vizData.id)
                setPlanElements(elements as any)
                setPlanRegions(regions as any)
              }
            }
          } catch (vizError) {
            console.warn('Failed to load visualization data:', vizError)
          }
        }
      } catch (err) {
        setError('加载校区数据失败')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    
    loadInitialData()
  }, [])

  // 处理校区点击
  const handleCampusClick = async (campusId: number) => {
    try {
      setLoading(true)
      const campus = await campusService.findOne(campusId)
      setSelectedCampus(campus)
      setSelectedBuilding(null)
      setSelectedFloor(null)
      setSelectedRoom(null)
      setCurrentLevel('campus')
      
      // 加载可视化数据
      try {
        const vizData = await visualizationService.getVisualizationData('campus', campusId)
        if (vizData) {
          setVisualizationData(vizData)
          setViewMode(vizData.viewMode === 'map' ? 'offline' : 'svg')
          if (vizData.id) {
            const elements = await visualizationService.getPlanElements(vizData.id)
            const regions = await visualizationService.getPlanRegions(vizData.id)
            setPlanElements(elements as any)
            setPlanRegions(regions as any)
          }
        } else {
          setVisualizationData(null)
          setViewMode('svg')
          setPlanElements([])
          setPlanRegions([])
        }
      } catch (vizError) {
        console.warn('Failed to load visualization data:', vizError)
        setVisualizationData(null)
        setPlanElements([])
        setPlanRegions([])
      }
    } catch (err) {
      setError('加载校区详情失败')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // 处理楼栋点击
  const handleBuildingClick = async (buildingId: number) => {
    try {
      setLoading(true)
      const building = await buildingService.findOne(buildingId)
      setSelectedBuilding(building)
      setSelectedFloor(null)
      setSelectedRoom(null)
      setCurrentLevel('building')
      
      // 加载可视化数据
      try {
        const vizData = await visualizationService.getVisualizationData('building', buildingId)
        if (vizData) {
          setVisualizationData(vizData)
          setViewMode(vizData.viewMode === 'map' ? 'offline' : 'svg')
          if (vizData.id) {
            const elements = await visualizationService.getPlanElements(vizData.id)
            const regions = await visualizationService.getPlanRegions(vizData.id)
            setPlanElements(elements as any)
            setPlanRegions(regions as any)
          }
        }
      } catch (vizError) {
        console.warn('Failed to load visualization data:', vizError)
        setVisualizationData(null)
        setPlanElements([])
        setPlanRegions([])
      }
    } catch (err) {
      setError('加载楼栋详情失败')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // 处理楼层点击
  const handleFloorClick = async (floorId: number) => {
    try {
      setLoading(true)
      const floor = await floorService.findOne(floorId)
      setSelectedFloor(floor)
      setSelectedRoom(null)
      setCurrentLevel('floor')
      
      // 加载可视化数据
      try {
        const vizData = await visualizationService.getVisualizationData('floor', floorId)
        if (vizData) {
          setVisualizationData(vizData)
          setViewMode(vizData.viewMode === 'map' ? 'offline' : 'svg')
          if (vizData.id) {
            const elements = await visualizationService.getPlanElements(vizData.id)
            const regions = await visualizationService.getPlanRegions(vizData.id)
            setPlanElements(elements as any)
            setPlanRegions(regions as any)
          }
        }
      } catch (vizError) {
        console.warn('Failed to load visualization data:', vizError)
        setVisualizationData(null)
        setPlanElements([])
        setPlanRegions([])
      }
    } catch (err) {
      setError('加载楼层详情失败')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // 处理房间点击
  const handleRoomClick = async (roomId: number) => {
    try {
      setLoading(true)
      const room = await roomService.findOne(roomId)
      setSelectedRoom(room)
      setCurrentLevel('room')
      
      // 对于房间层级，不加载独立的可视化数据，保持父级的可视化
    } catch (err) {
      setError('加载房间详情失败')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // 回到上一级
  const goBackToCampus = () => {
    if (selectedCampus) {
      handleCampusClick(selectedCampus.id)
    }
  }

  const goBackToBuilding = () => {
    if (selectedBuilding) {
      handleBuildingClick(selectedBuilding.id)
    }
  }

  const goBackToFloor = () => {
    if (selectedFloor) {
      handleFloorClick(selectedFloor.id)
    }
  }

  // 渲染可视化内容
  const renderVisualization = () => {
    if (loading) {
      return <Spin size="large" style={{ display: 'block', margin: 'auto', marginTop: '50px' }} />
    }

    if (error) {
      return <Alert message="错误" description={error} type="error" showIcon />
    }

    // 如果没有可视化数据，显示提示
    if (!visualizationData) {
      return (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <p>暂无可视化数据</p>
        </div>
      )
    }

    // 根据视图模式渲染不同组件
    if (viewMode === 'amap') {
      return (
        <AMapView
          campus={selectedCampus}
          buildings={selectedBuilding ? [selectedBuilding] : undefined}
          onCampusClick={goBackToCampus}
          onBuildingClick={goBackToBuilding}
        />
      )
    } else if (viewMode === 'fabric') {
      return (
        <FabricView
          planId={visualizationData.id}
          width={800}
          height={600}
          onElementsChange={setPlanElements}
          onRegionsChange={setPlanRegions}
        />
      )
    } else if (viewMode === 'svg') {
      return (
        <SVGView
          data={visualizationData}
          elements={planElements}
          regions={planRegions}
          onRoomClick={handleRoomClick}
        />
      )
    } else {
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
      )
    }
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2>房源可视化</h2>
          <Space>
            <Button onClick={() => setImportVisible(true)}>导入数据</Button>
          </Space>
        </div>
        
        {visualizationData && (
          <ViewSwitcher viewMode={viewMode} onChange={setViewMode} />
        )}
        
        <NavigationBreadcrumbs
          currentLevel={currentLevel}
          campus={selectedCampus || undefined}
          building={selectedBuilding || undefined}
          floor={selectedFloor || undefined}
          room={selectedRoom || undefined}
          onCampusClick={goBackToCampus}
          onBuildingClick={goBackToBuilding}
          onFloorClick={goBackToFloor}
        />
        
        <div style={{ height: '600px', border: '1px solid #e8e8e8', borderRadius: '4px', overflow: 'hidden' }}>
          <FabricErrorBoundary>
            {renderVisualization()}
          </FabricErrorBoundary>
        </div>
      </Card>

      {/* 导入对话框 */}
      <ImportDialog
        open={importVisible}
        onClose={() => setImportVisible(false)}
        format={'svg'}
        onImport={async (data) => {
          // TODO: 实现导入逻辑
          console.log('Import data:', data)
        }}
      />
    </div>
  )
}

export default Visualization
