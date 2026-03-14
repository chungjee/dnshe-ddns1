import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

interface Commercial {
  id: number;
  roomId: number;
  tenantName?: string;
  tenantPhone?: string;
  businessType?: string;
  rentAmount: number;
  status: string;
  room?: { roomNumber: string };
}

const Commercial: React.FC = () => {
  const [data, setData] = useState<Commercial[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<Commercial | null>(null);
  const [form] = Form.useForm();
  const [statusFilter, setStatusFilter] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (statusFilter) params.status = statusFilter;
      const response = await axios.get('/api/v1/commercial', {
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

  useEffect(() => { fetchData(); }, [statusFilter]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      if (editingItem) {
        await axios.put(`/api/v1/commercial/${editingItem.id}`, values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/commercial', values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch (error: any) {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/v1/commercial/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const statusColors: Record<string, string> = { available: 'green', rented: 'blue', maintenance: 'orange' };

  const columns: any = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '房间号', key: 'room', width: 100, render: (_: any, r: Commercial) => r.room?.roomNumber || '-' },
    { title: '租户', dataIndex: 'tenantName', key: 'tenantName' },
    { title: '电话', dataIndex: 'tenantPhone', key: 'tenantPhone', width: 120 },
    { title: '经营类型', dataIndex: 'businessType', key: 'businessType' },
    { title: '月租金', dataIndex: 'rentAmount', key: 'rentAmount', width: 100, render: (a: number) => `¥${a?.toLocaleString() || 0}` },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (s: string) => <Tag color={statusColors[s] || 'default'}>{s === 'available' && '可租' || s === 'rented' && '已租' || s === 'maintenance' && '维护中' || s}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 150,
      render: (_: any, r: Commercial) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(r); form.setFieldsValue(r); setModalVisible(true); }}>编辑</Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="商业用房管理">
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索租户/类型" style={{ width: 200 }} />
          <Select placeholder="状态筛选" allowClear onChange={setStatusFilter} style={{ width: 120 }}>
            <Option value="available">可租</Option>
            <Option value="rented">已租</Option>
            <Option value="maintenance">维护中</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); form.resetFields(); setModalVisible(true); }}>
            新增
          </Button>
        </Space>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title={editingItem ? '编辑' : '新增'} open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomId" label="房间 ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="tenantName" label="租户姓名"><Input /></Form.Item>
          <Form.Item name="tenantPhone" label="联系电话"><Input /></Form.Item>
          <Form.Item name="businessType" label="经营类型"><Input placeholder="例如：餐饮/零售" /></Form.Item>
          <Form.Item name="rentAmount" label="月租金 (元)" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="状态" initialValue="available">
            <Select><Option value="available">可租</Option><Option value="rented">已租</Option><Option value="maintenance">维护中</Option></Select>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space><Button onClick={() => setModalVisible(false)}>取消</Button><Button type="primary" htmlType="submit">确定</Button></Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Commercial;
