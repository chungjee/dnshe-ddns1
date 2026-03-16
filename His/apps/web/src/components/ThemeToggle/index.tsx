import React from 'react';
import { Switch } from 'antd';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onToggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '4px 8px',
      }}
    >
      <SunOutlined
        style={{
          fontSize: 16,
          color: theme === 'light' ? '#faad14' : '#999',
          transition: 'color 0.3s',
        }}
      />
      <Switch
        checked={theme === 'dark'}
        onChange={onToggle}
        checkedChildren={<MoonOutlined />}
        unCheckedChildren={<SunOutlined />}
        size="small"
      />
      <MoonOutlined
        style={{
          fontSize: 16,
          color: theme === 'dark' ? '#1890ff' : '#999',
          transition: 'color 0.3s',
        }}
      />
    </div>
  );
};

export default ThemeToggle;
