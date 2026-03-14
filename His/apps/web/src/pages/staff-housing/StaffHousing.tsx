import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, DatePicker, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { RangePicker } = DatePicker;

interface StaffHousing {
  id: number;
  roomId: number;
  employeeId: number;
  housingType: string;
  status: string;
  startDate: string;
  endDate: string;
  room?: { roomNumber: string };
  employee?: { realName: string };
}

const StaffHousing: React.FC = () => {
  const [data, setData] = useState<StaffHousing[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<StaffHousing | null>(null);
  const [form] = Form.useForm();
  const [typeFilter, setTypeFilter] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (typeFilter) params.housingType = typeFilter;
      const response = await axios.get('/api/v1/staff-housing', {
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

  useEffect(() => { fetchData(); }, [typeFilter]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const submitData = {
        ...values,
        startDate: values.dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: values.dateRange?.[1]?.format('YYYY-MM-DD'),
      };
      if (editingItem) {
        await axios.put(`/api/v1/staff-housing/${editingItem.id}`, submitData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/staff-housing', submitData, {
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
      await axios.delete(`/api/v1/staff-housing/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const typeColors: Record<string, string> = { transit: 'blue', welfare: 'green' };
  const statusColors: Record<string, string> = { active: 'green', expired: 'red', terminated: 'default' };

  const columns: any = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '房间号', key: 'room', width: 100, render: (_: any, r: StaffHousing) => r.room?.roomNumber || '-' },
    { title: '教职工', key: 'employee', width: 100, render: (_: any, r: StaffHousing) => r.employee?.realName || '-' },
    {
      title: '类型', dataIndex: 'housingType', width: 100,
      render: (t: string) => <Tag color={typeColors[t] || 'default'}>{t === 'transit' && '周转房' || t === 'welfare' && '福利房' || t}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (s: string) => <Tag color={statusColors[s] || 'default'}>{s === 'active' && '生效中' || s === 'expired' && '已过期' || s === 'terminated' && '已终止' || s}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 200,
      render: (_: any, r: StaffHousing) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(r); form.setFieldsValue(r); setModalVisible(true); }}>编辑</Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="教职工住房管理">
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索" style={{ width: 200 }} />
          <Select placeholder="类型筛选" allowClear onChange={setTypeFilter} style={{ width: 120 }}>
            <Option value="transit">周转房</Option>
            <Option value="welfare">福利房</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); form.resetFields(); setModalVisible(true); }}>
            新增分配
          </Button>
        </Space>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title={editingItem ? '编辑' : '新增'} open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="roomId" label="房间 ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="employeeId" label="教职工 ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="housingType" label="类型" rules={[{ required: true }]}>
            <Select><Option value="transit">周转房</Option><Option value="welfare">福利房</Option></Select>
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active">
            <Select><Option value="active">生效中</Option><Option value="expired">已过期</Option><Option value="terminated">已终止</Option></Select>
          </Form.Item>
          <Form.Item name="dateRange" label="分配期限" rules={[{ required: true }]}><RangePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space><Button onClick={() => setModalVisible(false)}>取消</Button><Button type="primary" htmlType="submit">确定</Button></Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StaffHousing;
