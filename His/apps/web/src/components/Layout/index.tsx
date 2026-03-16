import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import TopNav from '@/components/TopNav';
import HelpSidebar from '@/components/HelpSidebar';
import { useTheme } from '@/config/theme';

const Layout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme === 'dark' ? '#141414' : '#f0f2f5',
        transition: 'background 0.3s',
      }}
    >
      {/* 顶部导航栏 */}
      <TopNav onHelpClick={() => setHelpOpen(true)} onThemeToggle={toggleTheme} theme={theme} />

      {/* 主内容区域 */}
      <main
        style={{
          minHeight: 'calc(100vh - 60px)',
          padding: '24px',
          marginRight: helpOpen ? '400px' : '0',
          transition: 'margin-right 0.3s ease',
        }}
      >
        <Outlet />
      </main>

      {/* 帮助侧边栏 */}
      <HelpSidebar open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
};

export default Layout;
