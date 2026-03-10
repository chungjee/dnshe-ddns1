import React, { useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import type { Campus, Building, Floor, Room } from '../../types/property'

// 修复Leaflet marker图标问题
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

interface MapViewProps {
  currentLevel: 'campus' | 'building' | 'floor' | 'room'
  campus?: Campus
  buildings?: Building[]
  floors?: Floor[]
  rooms?: Room[]
  onCampusClick: (campusId: number) => void
  onBuildingClick: (buildingId: number) => void
  onFloorClick: (floorId: number) => void
  onRoomClick: (roomId: number) => void
}

const MapView: React.FC<MapViewProps> = ({
  currentLevel,
  campus,
  buildings,
  floors,
  rooms,
  onBuildingClick,
  onFloorClick,
  onRoomClick
}) => {
  // 根据当前层级确定中心点和缩放级别
  const center = useMemo(() => {
    if (currentLevel === 'campus' && campus) {
      return [39.9042, 116.4074] // 北京默认坐标
    } else if (currentLevel === 'building' && buildings?.[0]) {
      return [39.9042, 116.4074]
    } else if (currentLevel === 'floor' && floors?.[0]) {
      return [39.9042, 116.4074]
    } else if (currentLevel === 'room' && rooms?.[0]) {
      return [39.9042, 116.4074]
    }
    return [39.9042, 116.4074]
  }, [currentLevel, campus, buildings, floors, rooms])

  const zoom = useMemo(() => {
    switch (currentLevel) {
      case 'campus': return 10
      case 'building': return 15
      case 'floor': return 18
      case 'room': return 20
      default: return 10
    }
  }, [currentLevel])

  return (
    <MapContainer
      center={center as [number, number]}
      zoom={zoom}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* 渲染标记 */}
      {currentLevel === 'campus' && campus && (
        <Marker position={center as [number, number]}>
          <Popup>{campus.name}</Popup>
        </Marker>
      )}
      
      {currentLevel === 'building' && buildings?.map(building => (
        <Marker 
          key={building.id} 
          position={center as [number, number]}
          eventHandlers={{
            click: () => onBuildingClick(building.id)
          }}
        >
          <Popup>{building.name}</Popup>
        </Marker>
      ))}
      
      {currentLevel === 'floor' && floors?.map(floor => (
        <Marker 
          key={floor.id} 
          position={center as [number, number]}
          eventHandlers={{
            click: () => onFloorClick(floor.id)
          }}
        >
          <Popup>{floor.floorNumber}层</Popup>
        </Marker>
      ))}
      
      {currentLevel === 'room' && rooms?.map(room => (
        <Marker 
          key={room.id} 
          position={center as [number, number]}
          eventHandlers={{
            click: () => onRoomClick(room.id)
          }}
        >
          <Popup>{room.roomNumber}</Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export default MapView