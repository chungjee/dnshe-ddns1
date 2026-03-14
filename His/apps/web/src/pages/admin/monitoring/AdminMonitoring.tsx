import React, { useState, useEffect } from 'react';
import { Card, Statistic, Progress, Row, Col, Table, Tag, Button, message } from 'antd';
import {
  CpuOutlined,
  MemoryOutlined,
  DatabaseOutlined,
  UserOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import axios from 'axios';

interface PerformanceMetrics {
  apiResponseTime: number;
  dbQueryTime: number;
  cacheHitRate: number;
  activeUsers: number;
}

interface ResourceUsage {
  cpu: number;
  memory: number;
  disk: number;
  connections: number;
}

const AdminMonitoring: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [performance, setPerformance] = useState<PerformanceMetrics>({
    apiResponseTime: 0,
    dbQueryTime: 0,
    cacheHitRate: 0,
    activeUsers: 0,
  });
  const [resources, setResources] = useState<ResourceUsage>({
    cpu: 0,
    memory: 0,
    disk: 0,
    connections: 0,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const [perfRes, resRes] = await Promise.all([
        axios.get('/api/v1/admin/monitoring/performance', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('/api/v1/admin/monitoring/resources', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setPerformance(perfRes.data);
      setResources(resRes.data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // 每 30 秒刷新一次
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getProgressColor = (value: number) => {
    if (value >= 90) return 'red';
    if (value >= 70) return 'orange';
    return 'success';
  };

  return (
    <div style={{ padding: 24 }}>
      <Card title="系统监控">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card size="small" title="CPU 使用率">
              <Progress
                percent={resources.cpu}
                strokeColor={getProgressColor(resources.cpu)}
                format={(percent) => `${percent?.toFixed(1)}%`}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card size="small" title="内存使用率">
              <Progress
                percent={resources.memory}
                strokeColor={getProgressColor(resources.memory)}
                format={(percent) => `${percent?.toFixed(1)}%`}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card size="small" title="磁盘使用率">
              <Progress
                percent={resources.disk}
                strokeColor={getProgressColor(resources.disk)}
                format={(percent) => `${percent?.toFixed(1)}%`}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card size="small" title="数据库连接">
              <Statistic
                value={resources.connections}
                prefix={<DatabaseOutlined />}
                suffix="个"
              />
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="API 响应时间"
                value={performance.apiResponseTime}
                suffix="ms"
                prefix={<SyncOutlined spin />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="数据库查询时间"
                value={performance.dbQueryTime}
                suffix="ms"
                prefix={<DatabaseOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="缓存命中率"
                value={performance.cacheHitRate}
                precision={1}
                suffix="%"
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="活跃用户"
                value={performance.activeUsers}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default AdminMonitoring;
