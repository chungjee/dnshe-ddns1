import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Space, Popconfirm, message, Statistic, Row, Col } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined, ClockCircleOutlined, ExclamationOutlined } from '@ant-design/icons';
import axios from 'axios';

interface Contract {
  id: number;
  roomId: number;
  tenantId: number;
  status: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  room?: {
    roomNumber: string;
  };
  tenant?: {
    realName: string;
  };
}

const AdminContracts: React.FC = () => {
  const [data, setData] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [expiringStats, setExpiringStats] = useState({ '60days': 0, '30days': 0, '7days': 0 });

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const [contractsRes, expiringRes] = await Promise.all([
        axios.get('/api/v1/admin/contracts', {
          headers: { Authorization: `Bearer ${token}` },
          params: { page: 1, limit: 100 },
        }),
        axios.get('/api/v1/admin/contracts/expiring', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setData(contractsRes.data.data || []);
      setExpiringStats(expiringRes.data.stats || { '60days': 0, '30days': 0, '7days': 0 });
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReview = async (id: number, approved: boolean) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/contracts/${id}/review`, {
        approved,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success(approved ? '审核通过' : '审核拒绝');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleRenew = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 1);
      
      await axios.post(`/api/v1/admin/contracts/${id}/renew`, {
        endDate: endDate.toISOString().split('T')[0],
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('合同已续签 1 年');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleTerminate = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/contracts/${id}/terminate`, {
        reason: '管理员终止',
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('合同已终止');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const statusColors: Record<string, string> = {
    active: 'green',
    pending: 'orange',
    expired: 'red',
    terminated: 'default',
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '房间号',
      key: 'room',
      width: 100,
      render: (_: any, record: Contract) => record.room?.roomNumber || '-',
    },
    {
      title: '租户',
      key: 'tenant',
      width: 120,
      render: (_: any, record: Contract) => record.tenant?.realName || '-',
    },
    {
      title: '租金',
      dataIndex: 'rentAmount',
      key: 'rentAmount',
      width: 100,
      render: (amount: number) => `¥${amount?.toLocaleString() || 0}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {status === 'active' && '生效中'}
          {status === 'pending' && '待审核'}
          {status === 'expired' && '已过期'}
          {status === 'terminated' && '已终止'}
        </Tag>
      ),
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 110,
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      key: 'endDate',
      width: 110,
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      render: (_: any, record: Contract) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />}>
            详情
          </Button>
          {record.status === 'pending' && (
            <>
              <Button
                size="small"
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => handleReview(record.id, true)}
              >
                通过
              </Button>
              <Popconfirm
                title="确定拒绝吗？"
                onConfirm={() => handleReview(record.id, false)}
              >
                <Button size="small" danger icon={<CloseOutlined />}>
                  拒绝
                </Button>
              </Popconfirm>
            </>
          )}
          {record.status === 'active' && (
            <>
              <Button
                size="small"
                onClick={() => handleRenew(record.id)}
              >
                续签
              </Button>
              <Popconfirm
                title="确定终止合同吗？"
                onConfirm={() => handleTerminate(record.id)}
              >
                <Button size="small" danger>
                  终止
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="合同监管">
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="60 天内到期"
                value={expiringStats['60days']}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="30 天内到期"
                value={expiringStats['30days']}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="7 天内到期"
                value={expiringStats['7days']}
                prefix={<ExclamationOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>
    </div>
  );
};

export default AdminContracts;
