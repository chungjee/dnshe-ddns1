import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Popconfirm, message, Modal, Form, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { RangePicker } = DatePicker;

interface Contract {
  id: number;
  roomId: number;
  tenantName: string;
  tenantPhone: string;
  tenantIdCard: string;
  status: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  depositAmount: number;
  room?: { roomNumber: string; roomName?: string };
}

const Contracts: React.FC = () => {
  const [data, setData] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<Contract | null>(null);
  const [form] = Form.useForm();
  const [statusFilter, setStatusFilter] = useState<string>();
  const [keyword, setKeyword] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (statusFilter) params.status = statusFilter;
      if (keyword) params.tenantName = keyword;

      const response = await axios.get('/api/v1/contracts', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setData(response.data.data || []);
    } catch (error: any) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, keyword]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const submitData = {
        ...values,
        startDate: values.dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: values.dateRange?.[1]?.format('YYYY-MM-DD'),
      };
      
      if (editingItem) {
        await axios.put(`/api/v1/contracts/${editingItem.id}`, submitData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/contracts', submitData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/v1/contracts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const statusColors: Record<string, string> = {
    active: 'green',
    pending: 'orange',
    expired: 'red',
    terminated: 'default',
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: '房间号',
      key: 'room',
      width: 120,
      render: (_: any, r: Contract) => r.room?.roomNumber || '-',
    },
    { title: '租户', dataIndex: 'tenantName', key: 'tenantName' },
    { title: '电话', dataIndex: 'tenantPhone', key: 'tenantPhone', width: 120 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: string) => (
        <Tag color={statusColors[s] || 'default'}>
          {s === 'active' && '生效中'}
          {s === 'pending' && '待审核'}
          {s === 'expired' && '已过期'}
          {s === 'terminated' && '已终止'}
        </Tag>
      ),
    },
    {
      title: '租金',
      dataIndex: 'rentAmount',
      key: 'rentAmount',
      width: 100,
      render: (a: number) => `¥${a?.toLocaleString() || 0}`,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, r: Contract) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />}>详情</Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(r); form.setFieldsValue(r); setModalVisible(true); }}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="合同管理">
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索租户" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 200 }} allowClear />
          <Select placeholder="状态筛选" allowClear onChange={setStatusFilter} style={{ width: 120 }}>
            <Option value="active">生效中</Option>
            <Option value="pending">待审核</Option>
            <Option value="expired">已过期</Option>
            <Option value="terminated">已终止</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); form.resetFields(); setModalVisible(true); }}>
            新增合同
          </Button>
        </Space>

        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>

      <Modal title={editingItem ? '编辑合同' : '新增合同'} open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomId" label="房间 ID" rules={[{ required: true }]}>
            <Input placeholder="请输入房间 ID" />
          </Form.Item>
          <Form.Item name="tenantName" label="租户姓名" rules={[{ required: true }]}>
            <Input placeholder="请输入租户姓名" />
          </Form.Item>
          <Form.Item name="tenantPhone" label="联系电话" rules={[{ required: true }]}>
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item name="tenantIdCard" label="身份证号">
            <Input placeholder="请输入身份证号" />
          </Form.Item>
          <Form.Item name="rentAmount" label="月租金 (元)" rules={[{ required: true }]}>
            <Input type="number" placeholder="请输入月租金" />
          </Form.Item>
          <Form.Item name="depositAmount" label="押金 (元)">
            <Input type="number" placeholder="请输入押金" />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active">
            <Select>
              <Option value="active">生效中</Option>
              <Option value="pending">待审核</Option>
              <Option value="expired">已过期</Option>
              <Option value="terminated">已终止</Option>
            </Select>
          </Form.Item>
          <Form.Item label="合同期限" name="dateRange" rules={[{ required: true }]}>
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">确定</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Contracts;
