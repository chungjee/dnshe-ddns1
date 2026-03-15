import React from 'react';
import { Tabs } from 'antd';
import type { TabsProps } from 'antd';
import { GlobalOutlined, PictureOutlined, EditOutlined } from '@ant-design/icons';

interface ViewSwitcherProps {
  viewMode: 'amap' | 'offline' | 'svg' | 'fabric';
  onChange: (mode: 'amap' | 'offline' | 'svg' | 'fabric') => void;
}

const ViewSwitcher: React.FC<ViewSwitcherProps> = ({
  viewMode,
  onChange,
  disabled = false,
}) => {
  const items: TabsProps['items'] = [
    {
      key: 'amap',
      label: (
        <span>
          🗺️
          高德地图
        </span>
      ),
      children: null,
    },
    {
      key: 'offline',
      label: (
        <span>
          <GlobalOutlined />
          离线地图
        </span>
      ),
      children: null,
    },
    {
      key: 'svg',
      label: (
        <span>
          <PictureOutlined />
          SVG 户型
        </span>
      ),
      children: null,
    },
    {
      key: 'fabric',
      label: (
        <span>
          <EditOutlined />
          绘制模式
        </span>
      ),
      children: null,
    },
  ];

  return (
    <Tabs
      activeKey={viewMode}
      onChange={(key) => onChange(key as 'amap' | 'offline' | 'svg' | 'fabric')}
      items={items}
      size="small"
      style={{ marginBottom: 16 }}
    />
  );
};

export default ViewSwitcher;
