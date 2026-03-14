import React, { useState, useEffect } from 'react';
import { Table, Card, Input, Button, Space, Form, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

interface IpNet {
  ip: string;
  description?: string;
  createdAt: string;
}

interface IpRule {
  ip: string;
  type: 'whitelist' | 'blacklist';
  description?: string;
  createdAt: string;
}

const AdminIpRules: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [whitelist, setWhitelist] = useState<IpNet[]>([]);
  const [blacklist, setBlacklist] = useState<IpNet[]>([]);

  interface IpNet {
    ip: string;
    description?: string;
    createdAt: string;
  }

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/admin/security/ip-rules', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWhitelist(response.data.whitelist || []);
      setBlacklist(response.data.blacklist || []);
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (type: 'whitelist' | 'blacklist') => {
    try {
      const values = await form.validateFields();
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/admin/security/ip-rules', {
        ip: values.ip,
        type,
        description: values.description,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('IP 规则已添加');
      form.resetFields();
      fetchData();
    } catch (error: any) {
      if (error.response) {
        message.error(error.response.data.message);
      }
    }
  };

  const handleDelete = async (ip: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/v1/admin/security/ip-rules/${encodeURIComponent(ip)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('IP 规则已删除');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const createColumns = (type: 'whitelist' | 'blacklist') => [
    {
      title: 'IP 地址',
      dataIndex: 'ip',
      key: 'ip',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '添加时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: IpNet) => (
        <Button
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.ip)}
        >
          删除
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="IP 黑白名单">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <Card size="small" title="白名单" type="inner">
            <Space style={{ marginBottom: 16 }}>
              <Form form={form} layout="inline">
                <Form.Item name="ip" rules={[{ required: true, message: '请输入 IP 地址' }]}>
                  <Input placeholder="IP 地址" style={{ width: 150 }} />
                </Form.Item>
                <Form.Item name="description">
                  <Input placeholder="描述" style={{ width: 200 }} />
                </Form.Item>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd('whitelist')}>
                  添加
                </Button>
              </Form>
            </Space>
            <Table
              columns={createColumns('whitelist')}
              dataSource={whitelist}
              loading={loading}
              rowKey="ip"
              pagination={false}
              size="small"
            />
          </Card>

          <Card size="small" title="黑名单" type="inner">
            <Space style={{ marginBottom: 16 }}>
              <Form form={form} layout="inline">
                <Form.Item name="ip" rules={[{ required: true, message: '请输入 IP 地址' }]}>
                  <Input placeholder="IP 地址" style={{ width: 150 }} />
                </Form.Item>
                <Form.Item name="description">
                  <Input placeholder="描述" style={{ width: 200 }} />
                </Form.Item>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd('blacklist')}>
                  添加
                </Button>
              </Form>
            </Space>
            <Table
              columns={createColumns('blacklist')}
              dataSource={blacklist}
              loading={loading}
              rowKey="ip"
              pagination={false}
              size="small"
            />
          </Card>
        </Space>
      </Card>
    </div>
  );
};

export default AdminIpRules;
