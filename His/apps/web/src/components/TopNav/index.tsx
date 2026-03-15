import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Button, Input, Space } from 'antd';
import {
  SearchOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import type { MenuItem } from '@/config/navigation';
import { mainMenuItems, ROLES } from '@/config/navigation';
import { useStore } from '@/store/auth';

interface TopNavProps {
  onMenuToggle: () => void;
  collapsed: boolean;
}

const TopNav: React.FC<TopNavProps> = ({ onMenuToggle, collapsed }) => {
  const navigate = useNavigate();
  const { user } = useStore();

  const isAdmin = user?.userType === ROLES.ADMIN;

  // 过滤菜单项（根据角色）
  const filterMenuItems = (items: MenuItem[]): MenuItem[] => {
    return items
      .filter(item => !item.roles || item.roles.includes(user?.userType || ROLES.GUEST))
      .map(item => ({
        ...item,
        children: item.children ? filterMenuItems(item.children) : undefined,
      }));
  };

  const filteredMainMenu = filterMenuItems(mainMenuItems);

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <div
      style={{
        height: 64,
        background: '#fff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
      }}
    >
      {/* Logo 和系统名称 */}
      <div style={{ display: 'flex', alignItems: 'center', minWidth: 200 }}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onMenuToggle}
          style={{ fontSize: 18, marginRight: 16 }}
        />
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <HomeOutlined style={{ fontSize: 24, color: '#1890ff' }} />
          <span style={{ fontSize: 18, fontWeight: 'bold', color: '#333' }}>
            房屋管理系统
          </span>
        </Link>
      </div>

      {/* 主导航菜单 */}
      <Menu
        mode="horizontal"
        selectedKeys={[]}
        items={filteredMainMenu.slice(0, 5).map(item => ({
          key: item.key,
          label: item.label,
        }))}
        onClick={handleMenuClick}
        style={{ flex: 1, borderBottom: 'none', marginLeft: 32 }}
        overflowedIndicator={<MenuFoldOutlined />}
      />

      {/* 右侧功能区 */}
      <Space size="large" style={{ display: 'flex', alignItems: 'center' }}>
        {/* 搜索框 */}
        <Input
          placeholder="搜索房间、资产..."
          prefix={<SearchOutlined />}
          style={{ width: 250 }}
          onPressEnter={(e) => {
            const query = (e.target as HTMLInputElement).value;
            if (query.trim()) {
              navigate(`/search?q=${encodeURIComponent(query)}`);
            }
          }}
        />

        {/* 帮助按钮 */}
        <Button
          type="text"
          icon={<QuestionCircleOutlined />}
          onClick={() => navigate('/help')}
        >
          帮助
        </Button>

        {/* 系统设置（仅管理员） */}
        {isAdmin && (
          <Button
            type="primary"
            icon={<SettingOutlined />}
            onClick={() => navigate('/admin/settings')}
          >
            系统设置
          </Button>
        )}
      </Space>
    </div>
  );
};

export default TopNav;
