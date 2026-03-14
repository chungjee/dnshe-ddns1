import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, message, Modal, Form } from 'antd';
import { PlusOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { TextArea } = Input;

interface Application {
  id: number;
  applicantId: number;
  reason: string;
  status: string;
  applicantType: string;
  applicant?: { realName: string };
}

const Applications: React.FC = () => {
  const [data, setData] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [statusFilter, setStatusFilter] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (statusFilter) params.status = statusFilter;
      const response = await axios.get('/api/v1/applications', {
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
      await axios.post('/api/v1/applications', values, { headers: { Authorization: `Bearer ${token}` } });
      message.success('创建成功');
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch (error: any) { message.error('操作失败'); }
  };

  const handleReview = async (id: number, status: 'approved' | 'rejected') => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/applications/${id}/review`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      message.success(status === 'approved' ? '已通过' : '已拒绝');
      fetchData();
    } catch (error: any) { message.error('操作失败'); }
  };

  const statusColors: Record<string, string> = { pending: 'orange', approved: 'green', rejected: 'red' };
  const columns: any = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '申请人', key: 'applicant', render: (_: any, r: Application) => r.applicant?.realName || '-' },
    { title: '申请原因', dataIndex: 'reason', ellipsis: true },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (s: string) => <Tag color={statusColors[s] || 'default'}>{s === 'pending' && '待审核' || s === 'approved' && '已通过' || s === 'rejected' && '已拒绝' || s}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 150,
      render: (_: any, r: Application) => r.status === 'pending' && <Space><Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => handleReview(r.id, 'approved')}>通过</Button><Button size="small" danger icon={<CloseOutlined />} onClick={() => handleReview(r.id, 'rejected')}>拒绝</Button></Space>,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="申请管理">
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索" style={{ width: 200 }} />
          <Select placeholder="状态筛选" allowClear onChange={setStatusFilter} style={{ width: 120 }}>
            <Option value="pending">待审核</Option><Option value="approved">已通过</Option><Option value="rejected">已拒绝</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>新增申请</Button>
        </Space>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>
      <Modal title="新增申请" open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="reason" label="申请原因" rules={[{ required: true }]}><TextArea placeholder="请输入申请原因" rows={4} /></Form.Item>
          <Form.Item name="applicantType" label="申请人类型" initialValue="faculty">
            <Select><Option value="faculty">教职工</Option><Option value="student">学生</Option><Option value="staff">行政人员</Option></Select>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space><Button onClick={() => setModalVisible(false)}>取消</Button><Button type="primary" htmlType="submit">确定</Button></Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Applications;
