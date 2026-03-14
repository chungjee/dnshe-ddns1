import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Spin } from 'antd';
import {
  UserOutlined,
  HomeOutlined,
  FileTextOutlined,
  ToolOutlined,
} from '@ant-design/icons';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRooms: 0,
    occupancyRate: 0,
    pendingRepairs: 0,
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      // TODO: 调用 API 获取统计数据
      setStats({
        totalUsers: 1234,
        totalRooms: 5678,
        occupancyRate: 85.6,
        pendingRepairs: 12,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>管理员工作台</h2>
      
      <Spin spinning={loading}>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="用户总数"
                value={stats.totalUsers}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="房源总数"
                value={stats.totalRooms}
                prefix={<HomeOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="入住率"
                value={stats.occupancyRate}
                suffix="%"
                prefix={<HomeOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待处理报修"
                value={stats.pendingRepairs}
                prefix={<ToolOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Card title="快捷操作">
              {/* TODO: 添加快捷操作按钮 */}
            </Card>
          </Col>
          <Col span={12}>
            <Card title="系统通知">
              {/* TODO: 添加系统通知列表 */}
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  );
};

export default Dashboard;
