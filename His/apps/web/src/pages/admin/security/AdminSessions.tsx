import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Tag, Badge, Popconfirm, message, Descriptions, Drawer } from 'antd';
import { EyeOutlined, PoweroffOutlined, LockOutlined } from '@ant-design/icons';
import axios from 'axios';

interface Session {
  id: string;
  userId: number;
  username: string;
  ipAddress: string;
  userAgent: string;
  loginTime: string;
  lastActive: string;
}

const AdminSessions: React.FC = () => {
  const [data, setData] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/admin/security/sessions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(response.data.data || []);
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTerminate = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/v1/admin/security/sessions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('会话已终止');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    {
      title: '用户',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'IP 地址',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
    },
    {
      title: '登录时间',
      dataIndex: 'loginTime',
      key: 'loginTime',
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
    {
      title: '最后活跃',
      dataIndex: 'lastActive',
      key: 'lastActive',
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: Session) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedSession(record);
              setDetailVisible(true);
            }}
          >
            详情
          </Button>
          <Popconfirm
            title="确定强制下线此用户吗？"
            onConfirm={() => handleTerminate(record.id)}
          >
            <Button size="small" danger icon={<PoweroffOutlined />}>
              下线
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="会话管理">
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      <Drawer
        title="会话详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedSession && (
          <Descriptions column={1}>
            <Descriptions.Item label="用户">{selectedSession.username}</Descriptions.Item>
            <Descriptions.Item label="IP 地址">{selectedSession.ipAddress}</Descriptions.Item>
            <Descriptions.Item label="登录时间">
              {new Date(selectedSession.loginTime).toLocaleString('zh-CN')}
            </Descriptions.Item>
            <Descriptions.Item label="最后活跃">
              {new Date(selectedSession.lastActive).toLocaleString('zh-CN')}
            </Descriptions.Item>
            <Descriptions.Item label="User Agent" span={2}>
              {selectedSession.userAgent}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default AdminSessions;
