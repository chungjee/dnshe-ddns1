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
import ThemeToggle from '@/components/ThemeToggle';

interface TopNavProps {
  onHelpClick: () => void;
  onThemeToggle: () => void;
  theme: 'light' | 'dark';
}

const TopNav: React.FC<TopNavProps> = ({ onHelpClick, onThemeToggle, theme }) => {
  const navigate = useNavigate();
  const { user, logout } = useStore();
  const [searchVisible, setSearchVisible] = useState(false);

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

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 60,
          background: theme === 'dark' ? '#001529' : '#fff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          zIndex: 1000,
        }}
      >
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
            <span style={{ fontSize: 16, fontWeight: 'bold', color: theme === 'dark' ? '#fff' : '#333' }}>
              房屋管理系统
            </span>
            {user && roleLabels[user.userType] && (
              <Tag color={roleLabels[user.userType].color} style={{ fontSize: 10, marginTop: 2, width: 'fit-content' }}>
                {roleLabels[user.userType].text}
              </Tag>
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, marginLeft: 32 }}>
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
              background: 'transparent',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = theme === 'dark' ? '#1890ff1a' : '#e6f7ff')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <HomeOutlined style={{ fontSize: 18, color: theme === 'dark' ? '#fff' : '#333' }} />
            <span style={{ color: theme === 'dark' ? '#fff' : '#333' }}>首页</span>
          </div>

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
              background: 'transparent',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = theme === 'dark' ? '#1890ff1a' : '#e6f7ff')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <SearchOutlined style={{ fontSize: 18, color: theme === 'dark' ? '#fff' : '#333' }} />
            <span style={{ color: theme === 'dark' ? '#fff' : '#333' }}>搜索</span>
          </div>

          <Dropdown menu={{ items: businessMenu }} trigger={['click']}>
            <div
              style={{
                padding: '8px 16px',
                cursor: 'pointer',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                transition: 'background 0.3s',
                background: 'transparent',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = theme === 'dark' ? '#1890ff1a' : '#e6f7ff')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <AppstoreOutlined style={{ fontSize: 18, color: theme === 'dark' ? '#fff' : '#333' }} />
              <span style={{ color: theme === 'dark' ? '#fff' : '#333' }}>业务系统</span>
            </div>
          </Dropdown>

          <div
            onClick={onHelpClick}
            style={{
              padding: '8px 16px',
              cursor: 'pointer',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'background 0.3s',
              background: 'transparent',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = theme === 'dark' ? '#1890ff1a' : '#e6f7ff')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <QuestionCircleOutlined style={{ fontSize: 18, color: theme === 'dark' ? '#fff' : '#333' }} />
            <span style={{ color: theme === 'dark' ? '#fff' : '#333' }}>帮助</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />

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
                background: 'transparent',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = theme === 'dark' ? '#1890ff1a' : '#e6f7ff')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <SettingOutlined style={{ fontSize: 18, color: theme === 'dark' ? '#fff' : '#333' }} />
              <span style={{ color: theme === 'dark' ? '#fff' : '#333' }}>系统设置</span>
            </div>
          )}

          {user ? (
            <Dropdown menu={{ items: userMenu }} trigger={['click']}>
              <div
                style={{
                  padding: '8px 16px',
                  cursor: 'pointer',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'background 0.3s',
                  background: 'transparent',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = theme === 'dark' ? '#1890ff1a' : '#e6f7ff')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <UserOutlined style={{ fontSize: 18, color: theme === 'dark' ? '#fff' : '#333' }} />
                <span style={{ color: theme === 'dark' ? '#fff' : '#333' }}>{user.realName || user.username}</span>
                {roleLabels[user.userType] && (
                  <Tag color={roleLabels[user.userType].color} style={{ fontSize: 10 }}>
                    {roleLabels[user.userType].text}
                  </Tag>
                )}
              </div>
            </Dropdown>
          ) : (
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
      </div>

      <SearchModal open={searchVisible} onClose={() => setSearchVisible(false)} />
    </>
  );
};

export default TopNav;
