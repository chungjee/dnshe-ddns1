import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, theme } from 'antd';
import { useStore } from '@/store/auth';
import { mainMenuItems, type MenuItem, ROLES } from '@/config/navigation';
import TopNav from '@/components/TopNav';
import UserCenter from '@/components/UserCenter';

const { Sider, Content } = AntLayout;

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user } = useStore();
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();

  const handleMenuClick = () => {
    // 菜单点击由 TopNav 处理
  };

  // 过滤菜单项（根据角色）
  const filterMenuItems = (items: MenuItem[]): MenuItem[] => {
    return items
      .filter(item => !item.roles || item.roles.includes(user?.userType || ROLES.GUEST))
      .map(item => ({
        ...item,
        children: item.children ? filterMenuItems(item.children) : undefined,
      }));
  };

  const filteredMenuItems = filterMenuItems(mainMenuItems);

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* 顶部导航栏 */}
      <TopNav
        collapsed={collapsed}
        onMenuToggle={() => setCollapsed(!collapsed)}
      />

      <AntLayout>
        {/* 侧边栏 */}
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          theme="light"
          style={{
            marginTop: 0,
            background: colorBgContainer,
            borderRight: '1px solid #f0f0f0',
          }}
        >
          <div style={{ height: 32, margin: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {collapsed ? '菜单' : '功能菜单'}
          </div>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={filteredMenuItems as any}
            onClick={handleMenuClick}
          />
        </Sider>

        {/* 内容区域 */}
        <Content
          style={{
            margin: '16px',
            padding: 24,
            minHeight: 'calc(100vh - 128px)',
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Outlet />
        </Content>

        {/* 用户中心（固定在右下角） */}
        <div style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
        }}>
          <UserCenter />
        </div>
      </AntLayout>
    </div>
  );
};

export default Layout;
