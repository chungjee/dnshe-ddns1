import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Avatar, Tag, Space, MenuProps } from 'antd';
import {
  UserOutlined,
  HomeOutlined,
  SettingOutlined,
  LogoutOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useStore } from '@/store/auth';
import { roleLabels, ROLES } from '@/config/navigation';

const UserCenter: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'housing',
      icon: <HomeOutlined />,
      label: '我的住房',
      onClick: () => navigate('/my-housing'),
    },
    {
      key: 'applications',
      icon: <FileTextOutlined />,
      label: '我的申请',
      onClick: () => navigate('/my-applications'),
    },
    ...(user?.userType === ROLES.ADMIN
      ? [
          {
            key: 'settings',
            icon: <SettingOutlined />,
            label: '系统设置',
            onClick: () => navigate('/admin/settings'),
          },
        ]
      : []),
    { type: 'divider' } as any,
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
      danger: true,
    },
  ];

  const roleLabel = user?.userType ? roleLabels[user.userType] : null;

  return (
    <Dropdown
      menu={{ items: menuItems }}
      trigger={['click']}
      overlayStyle={{ width: 200 }}
    >
      <Space style={{ cursor: 'pointer', padding: '8px 16px' }}>
        <Avatar icon={<UserOutlined />} src={undefined} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 500 }}>
            {user?.realName || user?.username}
          </span>
          {roleLabel && (
            <Tag color={roleLabel.color} style={{ fontSize: 10, marginTop: 2 }}>
              {roleLabel.text}
            </Tag>
          )}
        </div>
      </Space>
    </Dropdown>
  );
};

export default UserCenter;
