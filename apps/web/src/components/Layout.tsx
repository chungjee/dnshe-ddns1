import React, { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout as AntLayout, Menu, theme } from 'antd'
import {
  HomeOutlined,
  BuildingOutlined,
  ApartmentOutlined,
  TeamOutlined,
  FileTextOutlined,
  ShoppingCartOutlined,
  FormOutlined,
  FileDoneOutlined,
  ToolOutlined,
  BarChartOutlined,
  PictureOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useStore } from '@/store/auth'

const { Header, Sider, Content } = AntLayout

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: '工作台' },
  { key: '/campuses', icon: <BuildingOutlined />, label: '校区管理' },
  { key: '/buildings', icon: <ApartmentOutlined />, label: '楼栋管理' },
  { key: '/rooms', icon: <HomeOutlined />, label: '房间管理' },
  {
    key: '/housing',
    icon: <TeamOutlined />,
    label: '房屋管理',
    children: [
      { key: '/staff-housing', label: '教职工住房' },
      { key: '/dormitory', label: '学生宿舍' },
      { key: '/offices', label: '办公用房' },
      { key: '/commercial', label: '商业用房' },
    ],
  },
  {
    key: '/business',
    icon: <FileTextOutlined />,
    label: '业务管理',
    children: [
      { key: '/applications', label: '申请管理' },
      { key: '/contracts', label: '合同管理' },
      { key: '/repairs', label: '报修管理' },
    ],
  },
  { key: '/reports', icon: <BarChartOutlined />, label: '统计报表' },
  { key: '/visualization', icon: <PictureOutlined />, label: '房源可视化' },
]

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useStore()
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken()

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div style={{
          height: 32,
          margin: 16,
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 'bold',
        }}>
          {collapsed ? '房产' : '房屋管理系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <AntLayout>
        <Header style={{
          padding: '0 16px',
          background: colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
            className: 'trigger',
            onClick: () => setCollapsed(!collapsed),
            style: { fontSize: 18, cursor: 'pointer' },
          })}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserOutlined />
              {user?.realName || user?.username}
            </span>
            <a onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <LogoutOutlined />
              退出
            </a>
          </div>
        </Header>
        <Content style={{
          margin: '16px',
          padding: 24,
          minHeight: 280,
          background: colorBgContainer,
          borderRadius: borderRadiusLG,
        }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  )
}

export default Layout
