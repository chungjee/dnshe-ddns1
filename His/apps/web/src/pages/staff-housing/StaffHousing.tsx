import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, DatePicker, message, Cascader } from 'antd';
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
  room?: { roomNumber: string; roomName?: string; building?: { id: number; name: string } };
  employee?: { realName: string };
}

interface RoomOption {
  value: number;
  label: string;
  children?: { value: number; label: string }[];
}

interface Room {
  id: number;
  roomNumber: string;
  roomName?: string;
  roomType: string;
  usageType: string;
  building?: { id: number; name: string };
  floor?: { id: number; floorNumber: number };
}

const StaffHousing: React.FC = () => {
  const [data, setData] = useState<StaffHousing[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<StaffHousing | null>(null);
  const [form] = Form.useForm();
  const [typeFilter, setTypeFilter] = useState<string>();
  const [buildings, setBuildings] = useState<RoomOption[]>([]);

  // 加载楼栋和房间数据
  const loadBuildingsAndRooms = async () => {
    try {
      const token = localStorage.getItem('token');
      const [buildingsRes, roomsRes] = await Promise.all([
        axios.get('/api/v1/buildings', {
          headers: { Authorization: `Bearer ${token}` },
          params: { limit: 100 },
        }),
        axios.get('/api/v1/rooms', {
          headers: { Authorization: `Bearer ${token}` },
          params: { limit: 1000 },
        }),
      ]);
      
      const buildingsData = buildingsRes.data.data || [];
      const roomsData = roomsRes.data.data || [];
      
      // 过滤出教职工住房性质的房间 (usageType 为 staff_housing 或 office)
      const staffRooms = roomsData.filter((r: Room) => 
        r.usageType === 'staff_housing' || r.roomType === 'office'
      );
      
      
      // 构建楼栋 - 房间级联选项
      const options = buildingsData.map((b: any) => ({
        value: b.id,
        label: b.name,
        children: staffRooms
          .filter((r: Room) => r.building?.id === b.id)
          .map((r: Room) => ({
            value: r.id,
            label: `${r.roomNumber}${r.roomName ? ` - ${r.roomName}` : ''}`,
          })),
      }));
      setBuildings(options);
    } catch (error: any) {
      console.error('加载房间数据失败:', error);
    }
  };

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

  useEffect(() => { 
    fetchData();
    loadBuildingsAndRooms();
  }, [typeFilter]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const submitData = {
        ...values,
        roomId: values.roomId?.[1] || values.roomId,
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
      message.error(error.response?.data?.message || '操作失败');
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
    { title: '房间号', key: 'room', width: 120, render: (_: any, r: StaffHousing) => r.room?.roomNumber || '-' },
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
      title: '操作', key: 'action', width: 180,
      render: (_: any, r: StaffHousing) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(r); form.setFieldsValue({...r, roomId: [r.room?.building?.id, r.roomId]}); setModalVisible(true); }}>编辑</Button>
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
          <Form.Item name="roomId" label="选择房间（仅显示教职工住房）" rules={[{ required: true, message: '请选择房间' }]}>
            <Cascader options={buildings} placeholder="请选择楼栋 - 房间" changeOnSelect />
          </Form.Item>
          <Form.Item name="employeeId" label="教职工 ID" rules={[{ required: true, message: '请输入教职工 ID' }]}>
            <Input placeholder="请输入教职工 ID" />
          </Form.Item>
          <Form.Item name="housingType" label="类型" rules={[{ required: true, message: '请选择类型' }]}>
            <Select><Option value="transit">周转房</Option><Option value="welfare">福利房</Option></Select>
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active">
            <Select><Option value="active">生效中</Option><Option value="expired">已过期</Option><Option value="terminated">已终止</Option></Select>
          </Form.Item>
          <Form.Item name="dateRange" label="分配期限" rules={[{ required: true, message: '请选择分配期限' }]}>
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space><Button onClick={() => setModalVisible(false)}>取消</Button><Button type="primary" htmlType="submit">确定</Button></Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StaffHousing;
