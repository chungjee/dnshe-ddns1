import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Space, Select, Popconfirm, message, Badge } from 'antd';
import { EyeOutlined, ToolOutlined, ExclamationOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

interface WorkOrder {
  id: number;
  title: string;
  status: string;
  priority: string;
  roomId: number;
  assignedTo?: number;
  createdAt: string;
  dueDate?: string;
  room?: {
    roomNumber: string;
  };
}

const AdminWorkOrders: React.FC = () => {
  const [data, setData] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>();
  const [priorityFilter, setPriorityFilter] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const response = await axios.get('/api/v1/admin/work-orders', {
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
  }, [statusFilter, priorityFilter]);

  const handleDispatch = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/work-orders/${id}/dispatch`, {
        assignedTo: 1, // TODO: 选择维修人员
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('工单已分配');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handlePrioritize = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/work-orders/${id}/prioritize`, {} , {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('已设为紧急工单');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'orange',
    assigned: 'blue',
    in_progress: 'processing',
    completed: 'green',
    cancelled: 'default',
  };

  const priorityColors: Record<string, string> = {
    low: 'default',
    medium: 'processing',
    high: 'orange',
    urgent: 'red',
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '房间号',
      key: 'room',
      width: 100,
      render: (_: any, record: WorkOrder) => record.room?.roomNumber || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Badge
          status={statusColors[status] as any || 'default'}
          text={
            status === 'pending' && '待处理' ||
            status === 'assigned' && '已分配' ||
            status === 'in_progress' && '处理中' ||
            status === 'completed' && '已完成' ||
            status === 'cancelled' && '已取消' ||
            status
          }
        />
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => (
        <Tag color={priorityColors[priority] || 'default'}>
          {priority === 'low' && '低'}
          {priority === 'medium' && '中'}
          {priority === 'high' && '高'}
          {priority === 'urgent' && '紧急'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: WorkOrder) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />}>
            详情
          </Button>
          {record.status === 'pending' && (
            <Button
              size="small"
              type="primary"
              icon={<ToolOutlined />}
              onClick={() => handleDispatch(record.id)}
            >
              分配
            </Button>
          )}
          {record.priority !== 'urgent' && (
            <Button
              size="small"
              danger
              icon={<ExclamationOutlined />}
              onClick={() => handlePrioritize(record.id)}
            >
              紧急
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="工单监管">
        <Space style={{ marginBottom: 16 }}>
          <Select
            placeholder="状态筛选"
            allowClear
            onChange={setStatusFilter}
            style={{ width: 120 }}
          >
            <Option value="pending">待处理</Option>
            <Option value="assigned">已分配</Option>
            <Option value="in_progress">处理中</Option>
            <Option value="completed">已完成</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
          <Select
            placeholder="优先级筛选"
            allowClear
            onChange={setPriorityFilter}
            style={{ width: 120 }}
          >
            <Option value="low">低</Option>
            <Option value="medium">中</Option>
            <Option value="high">高</Option>
            <Option value="urgent">紧急</Option>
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
    </div>
  );
};

export default AdminWorkOrders;
