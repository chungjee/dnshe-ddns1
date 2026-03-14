import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { TextArea } = Input;

interface Dormitory {
  id: number;
  roomId: number;
  bedCount: number;
  occupiedBeds: number;
  genderLimit?: string;
  gradeLimit?: string;
  room?: { roomNumber: string };
}

const Dormitory: React.FC = () => {
  const [data, setData] = useState<Dormitory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<Dormitory | null>(null);
  const [form] = Form.useForm();
  const [genderFilter, setGenderFilter] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (genderFilter) params.genderLimit = genderFilter;
      const response = await axios.get('/api/v1/dormitory', {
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

  useEffect(() => { fetchData(); }, [genderFilter]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      if (editingItem) {
        await axios.put(`/api/v1/dormitory/${editingItem.id}`, values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/dormitory', values, {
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
      await axios.delete(`/api/v1/dormitory/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const genderColors: Record<string, string> = { male: 'blue', female: 'pink', mixed: 'green' };

  const columns: any = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '房间号', key: 'room', width: 100, render: (_: any, r: Dormitory) => r.room?.roomNumber || '-' },
    { title: '床位数', dataIndex: 'bedCount', width: 80 },
    { title: '已占用', dataIndex: 'occupiedBeds', width: 80 },
    { title: '空余', key: 'available', width: 80, render: (_: any, r: Dormitory) => r.bedCount - r.occupiedBeds },
    {
      title: '性别限制', dataIndex: 'genderLimit', width: 100,
      render: (g?: string) => <Tag color={genderColors[g || 'mixed']}>{g === 'male' && '男' || g === 'female' && '女' || g === 'mixed' && '混合' || '不限'}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 150,
      render: (_: any, r: Dormitory) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(r); form.setFieldsValue(r); setModalVisible(true); }}>编辑</Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="学生宿舍管理">
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索房间号" style={{ width: 200 }} />
          <Select placeholder="性别筛选" allowClear onChange={setGenderFilter} style={{ width: 120 }}>
            <Option value="male">男</Option>
            <Option value="female">女</Option>
            <Option value="mixed">混合</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); form.resetFields(); setModalVisible(true); }}>
            新增宿舍
          </Button>
        </Space>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title={editingItem ? '编辑' : '新增'} open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomId" label="房间 ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="bedCount" label="床位数量" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="occupiedBeds" label="已占用床位"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="genderLimit" label="性别限制">
            <Select><Option value="male">男</Option><Option value="female">女</Option><Option value="mixed">混合</Option></Select>
          </Form.Item>
          <Form.Item name="gradeLimit" label="年级限制"><TextArea placeholder="例如：2024 级" rows={2} /></Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space><Button onClick={() => setModalVisible(false)}>取消</Button><Button type="primary" htmlType="submit">确定</Button></Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Dormitory;
