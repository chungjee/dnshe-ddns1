import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Menu, Modal, Tag, Button } from 'antd';
import {
  HomeOutlined,
  SearchOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UserOutlined,
  FileTextOutlined,
  ToolOutlined,
  LogoutOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useStore } from '@/store/auth';
import { ROLES, roleLabels } from '@/config/navigation';
import SearchModal from '@/components/SearchModal';
import HelpSidebar from '@/components/HelpSidebar';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useStore();
  const [searchVisible, setSearchVisible] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const isAdmin = user?.userType === ROLES.ADMIN;

  const handleLogout = () => {
    Modal.confirm({
      title: '确定要退出登录吗？',
      onOk: () => {
        logout();
        navigate('/login');
      },
    });
  };

  // 业务系统菜单（未登录时点击跳转到登录页）
  const businessMenu = (
    <Menu>
      <Menu.Item key="applications" icon={<FileTextOutlined />} onClick={() => user ? navigate('/applications') : navigate('/login')}>
        申请管理
      </Menu.Item>
      <Menu.Item key="contracts" icon={<FileTextOutlined />} onClick={() => user ? navigate('/contracts') : navigate('/login')}>
        合同管理
      </Menu.Item>
      <Menu.Item key="repairs" icon={<ToolOutlined />} onClick={() => user ? navigate('/repairs') : navigate('/login')}>
        报修管理
      </Menu.Item>
    </Menu>
  );

  // 用户中心菜单
  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />} onClick={() => navigate('/profile')}>
        个人中心
      </Menu.Item>
      <Menu.Item key="housing" icon={<HomeOutlined />} onClick={() => navigate('/my-housing')}>
        我的住房
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} danger onClick={handleLogout}>
        退出登录
      </Menu.Item>
    </Menu>
  );

  const roleLabel = user?.userType ? roleLabels[user.userType] : null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        background: '#fff',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        zIndex: 1000,
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          minWidth: 200,
          cursor: 'pointer',
        }}
        onClick={() => navigate('/')}
      >
        <HomeOutlined style={{ fontSize: 28, color: '#1890ff' }} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 16, fontWeight: 'bold', color: '#333' }}>房屋管理系统</span>
          {roleLabel && (
            <Tag color={roleLabel.color} style={{ fontSize: 10, marginTop: 2, width: 'fit-content' }}>
              {roleLabel.text}
            </Tag>
          )}
        </div>
      </div>

      {/* 导航菜单 */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        {/* 首页 */}
        <div
          onClick={() => navigate('/')}
          style={{
            padding: '8px 16px',
            cursor: 'pointer',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.3s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#e6f7ff')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <HomeOutlined style={{ fontSize: 18 }} />
          <span>首页</span>
        </div>

        {/* 搜索 */}
        <div
          onClick={() => setSearchVisible(true)}
          style={{
            padding: '8px 16px',
            cursor: 'pointer',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.3s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#e6f7ff')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <SearchOutlined style={{ fontSize: 18 }} />
          <span>搜索</span>
        </div>

        {/* 业务系统 */}
        <Dropdown overlay={businessMenu} trigger={['click']}>
          <div
            style={{
              padding: '8px 16px',
              cursor: 'pointer',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'background 0.3s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#e6f7ff')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <AppstoreOutlined style={{ fontSize: 18 }} />
            <span>业务系统</span>
          </div>
        </Dropdown>

        {/* 帮助按钮 */}
        <div
          onClick={() => setHelpOpen(true)}
          style={{
            padding: '8px 16px',
            cursor: 'pointer',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.3s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#e6f7ff')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <QuestionCircleOutlined style={{ fontSize: 18 }} />
          <span>帮助</span>
        </div>
      </div>

      {/* 右侧功能区 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* 系统设置（仅管理员） */}
        {isAdmin && (
          <div
            onClick={() => navigate('/admin/settings')}
            style={{
              padding: '8px 16px',
              cursor: 'pointer',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'background 0.3s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#e6f7ff')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <SettingOutlined style={{ fontSize: 18 }} />
            <span>系统设置</span>
          </div>
        )}

        {/* 用户中心 */}
        {user ? (
          // 已登录：显示用户下拉菜单
          <Dropdown overlay={userMenu} trigger={['click']}>
            <div
              style={{
                padding: '8px 16px',
                cursor: 'pointer',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'background 0.3s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#e6f7ff')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <UserOutlined style={{ fontSize: 18 }} />
              <span>{user.realName || user.username}</span>
              {roleLabels[user.userType] && (
                <Tag color={roleLabels[user.userType].color} style={{ fontSize: 10 }}>
                  {roleLabels[user.userType].text}
                </Tag>
              )}
            </div>
          </Dropdown>
        ) : (
          // 未登录：显示登录按钮
          <Button
            type="primary"
            icon={<UserOutlined />}
            onClick={() => navigate('/login')}
            style={{
              padding: '8px 16px',
              borderRadius: 4,
              transition: 'background 0.3s',
            }}
          >
            登录
          </Button>
        )}
      </div>

      {/* 搜索弹窗 */}
      <SearchModal open={searchVisible} onClose={() => setSearchVisible(false)} />

      {/* 帮助侧边栏 */}
      <HelpSidebar open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
};

export default BottomNav;
