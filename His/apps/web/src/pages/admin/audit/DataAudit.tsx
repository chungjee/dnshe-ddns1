import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Input, DatePicker, Button, Drawer, Descriptions, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import axios from 'axios';

const { RangePicker } = DatePicker;

interface DataChangeLog {
  id: number;
  tableName: string;
  recordId: number;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  oldValue?: any;
  newValue?: any;
  changedBy?: number;
  changedAt: string;
  username?: string;
}

const AdminDataAudit: React.FC = () => {
  const [data, setData] = useState<DataChangeLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<DataChangeLog | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/admin/audit/data-changes', {
        headers: { Authorization: `Bearer ${token}` },
        params: { page: 1, limit: 100 },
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

  const actionColors: Record<string, string> = {
    INSERT: 'green',
    UPDATE: 'blue',
    DELETE: 'red',
  };

  const columns = [
    {
      title: '时间',
      dataIndex: 'changedAt',
      key: 'changedAt',
      width: 180,
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
    {
      title: '表名',
      dataIndex: 'tableName',
      key: 'tableName',
      width: 150,
      render: (name: string) => (
        <Tag color="purple">{name}</Tag>
      ),
    },
    {
      title: '记录 ID',
      dataIndex: 'recordId',
      key: 'recordId',
      width: 100,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      render: (action: string) => (
        <Tag color={actionColors[action] || 'default'}>
          {action === 'INSERT' && '新增'}
          {action === 'UPDATE' && '修改'}
          {action === 'DELETE' && '删除'}
        </Tag>
      ),
    },
    {
      title: '操作人',
      dataIndex: 'username',
      key: 'username',
      width: 120,
      render: (username?: string) => username || '系统',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: DataChangeLog) => (
        <Button
          size="small"
          onClick={() => {
            setSelectedLog(record);
            setDetailVisible(true);
          }}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="数据变更审计">
        <Space style={{ marginBottom: 16 }}>
          <Input
            placeholder="搜索表名"
            prefix={<SearchOutlined />}
            style={{ width: 250 }}
          />
          <RangePicker />
          <Button>查询</Button>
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
        title="变更详情"
        placement="right"
        width={800}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
      >
        {selectedLog && (
          <Descriptions column={1}>
            <Descriptions.Item label="表名">{selectedLog.tableName}</Descriptions.Item>
            <Descriptions.Item label="记录 ID">{selectedLog.recordId}</Descriptions.Item>
            <Descriptions.Item label="操作类型">
              <Tag color={actionColors[selectedLog.action]}>{selectedLog.action}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="操作时间">
              {new Date(selectedLog.changedAt).toLocaleString('zh-CN')}
            </Descriptions.Item>
            <Descriptions.Item label="操作人">
              {selectedLog.username || '系统'}
            </Descriptions.Item>
            {selectedLog.oldValue && (
              <Descriptions.Item label="变更前数据" span={2}>
                <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                  {JSON.stringify(selectedLog.oldValue, null, 2)}
                </pre>
              </Descriptions.Item>
            )}
            {selectedLog.newValue && (
              <Descriptions.Item label="变更后数据" span={2}>
                <pre style={{ background: '#f5f5f5', padding: 8, borderRadius: 4 }}>
                  {JSON.stringify(selectedLog.newValue, null, 2)}
                </pre>
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default AdminDataAudit;
