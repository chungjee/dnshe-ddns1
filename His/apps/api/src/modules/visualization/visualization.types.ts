// Visualization entity types

export enum ElementType {
  WALL = 'wall',
  DOOR = 'door',
  WINDOW = 'window',
  ROOM = 'room',
  FURNITURE = 'furniture',
  ANNOTATION = 'annotation',
  OTHER = 'other'
}

export enum ElementSource {
  DXF = 'dxf',
  MANUAL = 'manual'
}

export enum RegionType {
  POLYGON = 'polygon',
  RECT = 'rect',
  CIRCLE = 'circle'
}
