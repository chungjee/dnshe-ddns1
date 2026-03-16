import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from '@/components/BottomNav';

const Layout: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* 主内容区域 */}
      <main style={{ minHeight: '100vh', paddingBottom: 60 }}>
        <Outlet />
      </main>

      {/* 底部导航栏 */}
      <BottomNav />
    </div>
  );
};

export default Layout;
