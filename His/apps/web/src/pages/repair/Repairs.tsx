import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, message, Modal, Form } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { TextArea } = Input;

interface Repair {
  id: number;
  roomId: number;
  title: string;
  status: string;
  priority: string;
  room?: { roomNumber: string };
  reporter?: { realName: string };
  createdAt: string;
}

const Repairs: React.FC = () => {
  const [data, setData] = useState<Repair[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [statusFilter, setStatusFilter] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100, status: statusFilter };
      const response = await axios.get('/api/v1/repairs', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setData(response.data.data || []);
    } catch (error: any) { message.error('加载失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [statusFilter]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/repairs', values, { headers: { Authorization: `Bearer ${token}` } });
      message.success('创建成功');
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch (error: any) { message.error('操作失败'); }
  };

  const statusColors: Record<string, string> = { pending: 'orange', assigned: 'blue', in_progress: 'processing', completed: 'green' };
  const columns: any = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '标题', dataIndex: 'title' },
    { title: '房间号', key: 'room', width: 100, render: (_: any, r: Repair) => r.room?.roomNumber || '-' },
    { title: '报修人', key: 'reporter', width: 100, render: (_: any, r: Repair) => r.reporter?.realName || '-' },
    { title: '状态', dataIndex: 'status', width: 100, render: (s: string) => <Tag color={statusColors[s] || 'default'}>{s}</Tag> },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="报修管理">
        <Space style={{ marginBottom: 16 }}>
          <Select placeholder="状态筛选" allowClear onChange={setStatusFilter} style={{ width: 120 }}>
            <Option value="pending">待处理</Option><Option value="assigned">已分配</Option><Option value="in_progress">处理中</Option><Option value="completed">已完成</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>新增报修</Button>
        </Space>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title="新增报修" open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomId" label="房间 ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="title" label="报修标题" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="问题描述" rules={[{ required: true }]}><TextArea rows={4} /></Form.Item>
          <Form.Item name="priority" label="优先级" initialValue="medium"><Select><Option value="low">低</Option><Option value="medium">中</Option><Option value="high">高</Option></Select></Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}><Space><Button onClick={() => setModalVisible(false)}>取消</Button><Button type="primary" htmlType="submit">确定</Button></Space></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Repairs;
