import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { fabric } from 'fabric';
import FabricView from '@/components/visualization/FabricView';

// Mock fabric.js
jest.mock('fabric', () => ({
  fabric: {
    Canvas: jest.fn().mockImplementation(() => ({
      width: 800,
      height: 600,
      backgroundColor: '#f5f5f5',
      selection: true,
      preserveObjectStacking: true,
      add: jest.fn(),
      remove: jest.fn(),
      setActiveObject: jest.fn(),
      getActiveObject: jest.fn(),
      getObjects: jest.fn().mockReturnValue([]),
      requestRenderAll: jest.fn(),
      loadFromJSON: jest.fn(),
      toJSON: jest.fn(),
      dispose: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
      upperCanvasEl: {
        dispatchEvent: jest.fn()
      }
    })),
    Line: jest.fn(),
    Rect: jest.fn(),
    Polygon: jest.fn(),
    Polyline: jest.fn(),
    Circle: jest.fn(),
    Text: jest.fn()
  }
}));

// Mock services
jest.mock('@/services/dxf-export', () => ({
  default: {
    exportToDxf: jest.fn(),
    downloadDxfFile: jest.fn()
  }
}));

jest.mock('@/utils/fabric-to-dxf', () => ({
  planDataToDxfData: jest.fn()
}));

describe('FabricView', () => {
  const mockProps = {
    planId: 1,
    width: 800,
    height: 600,
    onElementsChange: jest.fn(),
    onRegionsChange: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders without crashing', () => {
    render(<FabricView {...mockProps} />);
    
    expect(screen.getByText('Select')).toBeInTheDocument();
    expect(screen.getByText('Wall')).toBeInTheDocument();
    expect(screen.getByText('Door')).toBeInTheDocument();
    expect(screen.getByText('Window')).toBeInTheDocument();
    expect(screen.getByText('Room')).toBeInTheDocument();
    expect(screen.getByText('Furniture')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();
  });

  test('handles tool selection', async () => {
    render(<FabricView {...mockProps} />);
    
    const wallButton = screen.getByText('Wall');
    fireEvent.click(wallButton);
    
    // Verify tool is selected
    expect(wallButton).toHaveClass('active');
  });

  test('handles undo/redo functionality', async () => {
    render(<FabricView {...mockProps} />);
    
    const undoButton = screen.getByText('Undo');
    const redoButton = screen.getByText('Redo');
    
    // Initially disabled
    expect(undoButton).toBeDisabled();
    expect(redoButton).toBeDisabled();
  });

  test('handles export functionality', async () => {
    render(<FabricView {...mockProps} />);
    
    const exportDxfButton = screen.getByText('Export DXF');
    fireEvent.click(exportDxfButton);
    
    // Verify export function is called
    await waitFor(() => {
      expect(require('@/services/dxf-export').default.exportToDxf).toHaveBeenCalled();
    });
  });

  test('handles layer visibility toggle', async () => {
    render(<FabricView {...mockProps} />);
    
    const wallsCheckbox = screen.getByLabelText('Walls');
    fireEvent.click(wallsCheckbox);
    
    // Verify layer visibility is toggled
    expect(wallsCheckbox).not.toBeChecked();
  });

  test('handles grid snapping', async () => {
    render(<FabricView {...mockProps} />);
    
    const snapToGridCheckbox = screen.getByLabelText('Snap to Grid');
    fireEvent.click(snapToGridCheckbox);
    
    // Verify grid snapping is enabled/disabled
    expect(snapToGridCheckbox).not.toBeChecked();
  });

  test('handles dimensions toggle', async () => {
    render(<FabricView {...mockProps} />);
    
    const dimensionsButton = screen.getByText('Show Dimensions');
    fireEvent.click(dimensionsButton);
    
    // Verify dimensions are shown
    expect(screen.getByText('Hide Dimensions')).toBeInTheDocument();
  });
});