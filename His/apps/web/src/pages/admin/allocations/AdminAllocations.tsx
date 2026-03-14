import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Space, Input, Select, Popconfirm, message, Drawer } from 'antd';
import { SearchOutlined, EyeOutlined, CloseCircleOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

interface Allocation {
  id: number;
  roomId: number;
  occupantId: number;
  occupantType: string;
  allocationType: string;
  status: string;
  startDate: string;
  endDate?: string;
  room?: {
    roomNumber: string;
    roomName?: string;
  };
  occupant?: {
    realName: string;
    username: string;
  };
}

const AdminAllocations: React.FC = () => {
  const [data, setData] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Allocation | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (statusFilter) params.status = statusFilter;

      const response = await axios.get('/api/v1/admin/allocations', {
        headers: { Authorization: `Bearer ${token}` },
        params,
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
  }, [statusFilter]);

  const handleReview = async (id: number, approved: boolean) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/allocations/${id}/review`, {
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

  const handleReclaim = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/allocations/${id}/reclaim`, {
        reason: '管理员强制收回',
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('房源已收回');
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
      width: 120,
      render: (_: any, record: Allocation) => record.room?.roomNumber || '-',
    },
    {
      title: '使用人',
      key: 'occupant',
      width: 120,
      render: (_: any, record: Allocation) => record.occupant?.realName || '-',
    },
    {
      title: '类型',
      dataIndex: 'allocationType',
      key: 'allocationType',
      width: 100,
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
      width: 120,
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      key: 'endDate',
      width: 120,
      render: (date?: string) => date ? new Date(date).toLocaleDateString('zh-CN') : '长期',
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: Allocation) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedRecord(record);
              setDetailVisible(true);
            }}
          >
            详情
          </Button>
          {record.status === 'pending' && (
            <>
              <Button
                size="small"
                type="primary"
                onClick={() => handleReview(record.id, true)}
              >
                通过
              </Button>
              <Popconfirm
                title="确定拒绝吗？"
                onConfirm={() => handleReview(record.id, false)}
              >
                <Button size="small" danger icon={<CloseCircleOutlined />}>
                  拒绝
                </Button>
              </Popconfirm>
            </>
          )}
          {record.status === 'active' && (
            <Popconfirm
              title="确定强制收回此房源吗？"
              onConfirm={() => handleReclaim(record.id)}
            >
              <Button size="small" danger>
                收回
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="分配监管">
        <Space style={{ marginBottom: 16 }}>
          <Input
            placeholder="搜索房间号/使用人"
            prefix={<SearchOutlined />}
            style={{ width: 250 }}
          />
          <Select
            placeholder="状态筛选"
            allowClear
            onChange={setStatusFilter}
            style={{ width: 150 }}
          >
            <Option value="active">生效中</Option>
            <Option value="pending">待审核</Option>
            <Option value="expired">已过期</Option>
            <Option value="terminated">已终止</Option>
          </Select>
        </Space>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      <Drawer
        title="分配详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedRecord && (
          <div>
            <p><strong>房间号:</strong> {selectedRecord.room?.roomNumber}</p>
            <p><strong>使用人:</strong> {selectedRecord.occupant?.realName}</p>
            <p><strong>类型:</strong> {selectedRecord.allocationType}</p>
            <p><strong>状态:</strong> {selectedRecord.status}</p>
            <p><strong>开始日期:</strong> {new Date(selectedRecord.startDate).toLocaleDateString('zh-CN')}</p>
            <p><strong>结束日期:</strong> {selectedRecord.endDate ? new Date(selectedRecord.endDate).toLocaleDateString('zh-CN') : '长期'}</p>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default AdminAllocations;
