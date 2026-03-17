import React, { useRef } from 'react'
import type { VisualizationData, PlanElement, PlanRegion } from '../../types/property'

interface SVGViewProps {
  data: VisualizationData
  elements: PlanElement[]
  regions: PlanRegion[]
  onRoomClick: (roomId: number) => void
}

const SVGView: React.FC<SVGViewProps> = ({ data, elements, regions, onRoomClick }) => {
  const svgRef = useRef<SVGSVGElement>(null)
  
  // 构建SVG路径
  const renderElements = () => {
    return elements.map(element => {
      if (element.elementType === 'wall') {
        const coords = element.coordinates as { x1: number; y1: number; x2: number; y2: number }
        return (
          <line
            key={element.id}
            x1={coords.x1}
            y1={coords.y1}
            x2={coords.x2}
            y2={coords.y2}
            stroke="#000"
            strokeWidth="2"
          />
        )
      } else if (element.elementType === 'room') {
        const coords = element.coordinates as { x: number; y: number; width: number; height: number }
        return (
          <rect
            key={element.id}
            x={coords.x}
            y={coords.y}
            width={coords.width}
            height={coords.height}
            fill="none"
            stroke="#000"
            strokeWidth="1"
            onClick={() => onRoomClick(element.id)}
            style={{ cursor: 'pointer' }}
          />
        )
      }
      return null
    })
  }

  // 渲染区域
  const renderRegions = () => {
    return regions.map(region => {
      if (region.regionType === 'rect') {
        const coords = region.coordinates as { x: number; y: number; width: number; height: number }
        return (
          <rect
            key={region.id}
            x={coords.x}
            y={coords.y}
            width={coords.width}
            height={coords.height}
            fill="rgba(0, 128, 255, 0.1)"
            stroke="#0080ff"
            strokeWidth="2"
            onClick={() => region.roomId && onRoomClick(region.roomId)}
            style={{ cursor: 'pointer' }}
          />
        )
      }
      return null
    })
  }

  return (
    <div style={{ overflow: 'auto', height: '600px', border: '1px solid #e8e8e8' }}>
      <svg
        ref={svgRef}
        width={`${data.scale || 1000}px`}
        height={`${data.scale || 1000}px`}
        viewBox={`0 0 ${data.scale || 1000} ${data.scale || 1000}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ backgroundColor: '#fff' }}
      >
        {renderElements()}
        {renderRegions()}
      </svg>
    </div>
  )
}

export default SVGView