import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Tag, Switch, Popconfirm, Drawer, message } from 'antd';
import { PlusOutlined, PlayCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

interface Task {
  id: number;
  taskName: string;
  taskType: string;
  cronExpression: string;
  status: 'active' | 'paused' | 'stopped';
  lastRunAt?: string;
  nextRunAt?: string;
  errorMessage?: string;
}

const AdminTasks: React.FC = () => {
  const [data, setData] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/admin/tasks', {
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

  const handleToggle = async (id: number, active: boolean) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/tasks/${id}/toggle`, { active }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success(active ? '任务已启用' : '任务已停用');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleRun = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/admin/tasks/${id}/run`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('任务已手动执行');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '执行失败');
    }
  };

  const statusColors: Record<string, string> = {
    active: 'green',
    paused: 'orange',
    stopped: 'red',
  };

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'taskName',
      key: 'taskName',
    },
    {
      title: '任务类型',
      dataIndex: 'taskType',
      key: 'taskType',
      width: 150,
    },
    {
      title: 'Cron 表达式',
      dataIndex: 'cronExpression',
      key: 'cronExpression',
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {status === 'active' && '运行中'}
          {status === 'paused' && '已暂停'}
          {status === 'stopped' && '已停止'}
        </Tag>
      ),
    },
    {
      title: '上次执行',
      dataIndex: 'lastRunAt',
      key: 'lastRunAt',
      width: 160,
      render: (time?: string) => time ? new Date(time).toLocaleString('zh-CN') : '-',
    },
    {
      title: '下次执行',
      dataIndex: 'nextRunAt',
      key: 'nextRunAt',
      width: 160,
      render: (time?: string) => time ? new Date(time).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      render: (_: any, record: Task) => (
        <Space>
          <Button
            size="small"
            onClick={() => {
              setSelectedTask(record);
              setDetailVisible(true);
            }}
          >
            详情
          </Button>
          {record.status !== 'stopped' && (
            <Switch
              size="small"
              checked={record.status === 'active'}
              onChange={(checked) => handleToggle(record.id, checked)}
              checkedChildren="运行"
              unCheckedChildren="暂停"
            />
          )}
          <Button
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={() => handleRun(record.id)}
            disabled={record.status === 'stopped'}
          >
            执行
          </Button>
          <Popconfirm
            title="确定删除此任务吗？"
            onConfirm={() => {}}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="定时任务管理">
        <Space style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />}>
            新建任务
          </Button>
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
        title="任务详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedTask && (
          <div>
            <p><strong>任务名称:</strong> {selectedTask.taskName}</p>
            <p><strong>任务类型:</strong> {selectedTask.taskType}</p>
            <p><strong>Cron 表达式:</strong> {selectedTask.cronExpression}</p>
            <p><strong>状态:</strong> {selectedTask.status}</p>
            <p><strong>上次执行:</strong> {selectedTask.lastRunAt ? new Date(selectedTask.lastRunAt).toLocaleString('zh-CN') : '-'}</p>
            <p><strong>下次执行:</strong> {selectedTask.nextRunAt ? new Date(selectedTask.nextRunAt).toLocaleString('zh-CN') : '-'}</p>
            {selectedTask.errorMessage && (
              <p style={{ color: 'red' }}><strong>错误信息:</strong> {selectedTask.errorMessage}</p>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default AdminTasks;
