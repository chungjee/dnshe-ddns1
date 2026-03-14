import React from 'react'
import { Breadcrumb } from 'antd'
import type { Campus, Building, Floor, Room } from '../../types/property'

interface NavigationBreadcrumbsProps {
  currentLevel: 'campus' | 'building' | 'floor' | 'room'
  campus?: Campus
  building?: Building
  floor?: Floor
  room?: Room
  onCampusClick: () => void
  onBuildingClick: () => void
  onFloorClick: () => void
}

const NavigationBreadcrumbs: React.FC<NavigationBreadcrumbsProps> = ({
  currentLevel,
  campus,
  building,
  floor,
  room,
  onCampusClick,
  onBuildingClick,
  onFloorClick
}) => {
  const items = [
    {
      title: '首页',
      onClick: () => {
        if (currentLevel !== 'campus') {
          onCampusClick()
        }
      },
      className: currentLevel === 'campus' ? 'active' : '',
      style: currentLevel === 'campus' ? { fontWeight: 'bold' } : {}
    }
  ]

  if (campus) {
    items.push({
      title: campus.name,
      onClick: () => {
        if (currentLevel !== 'campus') {
          onCampusClick()
        }
      },
      className: currentLevel === 'campus' ? 'active' : '',
      style: currentLevel === 'campus' ? { fontWeight: 'bold' } : {}
    })
  }

  if (building) {
    items.push({
      title: building.name,
      onClick: () => {
        if (currentLevel !== 'building') {
          onBuildingClick()
        }
      },
      className: currentLevel === 'building' ? 'active' : '',
      style: currentLevel === 'building' ? { fontWeight: 'bold' } : {}
    })
  }

  if (floor) {
    items.push({
      title: `${floor.floorNumber}层`,
      onClick: () => {
        if (currentLevel !== 'floor') {
          onFloorClick()
        }
      },
      className: currentLevel === 'floor' ? 'active' : '',
      style: currentLevel === 'floor' ? { fontWeight: 'bold' } : {}
    })
  }

  if (room) {
    items.push({
      title: room.roomNumber,
      onClick: () => {},
      className: 'active',
      style: { fontWeight: 'bold' }
    })
  }

  return (
    <Breadcrumb
      items={items.map((item, index) => ({
        ...item,
        onClick: index < items.length - 1 ? item.onClick : undefined
      }))}
      style={{ marginBottom: '16px' }}
    />
  )
}

export default NavigationBreadcrumbs