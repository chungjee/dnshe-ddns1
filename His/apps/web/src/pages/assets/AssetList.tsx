import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { TextArea } = Input;

interface Asset {
  id: number;
  assetCode: string;
  assetName: string;
  category: string;
  status: string;
  value: number;
  room?: { roomNumber: string; building?: { name: string } };
  responsiblePerson?: { realName: string };
}

const AssetList: React.FC = () => {
  const [data, setData] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<Asset | null>(null);
  const [form] = Form.useForm();
  const [categoryFilter, setCategoryFilter] = useState<string>();
  const [statusFilter, setStatusFilter] = useState<string>();
  const [keyword, setKeyword] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params: any = { page: 1, limit: 100 };
      if (categoryFilter) params.category = categoryFilter;
      if (statusFilter) params.status = statusFilter;
      if (keyword) params.keyword = keyword;

      const response = await axios.get('/api/v1/assets', {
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
  }, [categoryFilter, statusFilter, keyword]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      if (editingItem) {
        await axios.put(`/api/v1/assets/${editingItem.id}`, values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/assets', values, {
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
      await axios.delete(`/api/v1/assets/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const handleScrap = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/assets/${id}/scrap`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('已报废');
      fetchData();
    } catch (error: any) {
      message.error('操作失败');
    }
  };

  const categoryColors: Record<string, string> = {
    furniture: 'brown',
    appliance: 'blue',
    equipment: 'green',
    other: 'default',
  };

  const statusColors: Record<string, string> = {
    normal: 'green',
    damaged: 'red',
    maintaining: 'orange',
    scrap: 'default',
  };

  const columns: any = [
    { title: '资产编码', dataIndex: 'assetCode', key: 'assetCode', width: 150 },
    { title: '资产名称', dataIndex: 'assetName', key: 'assetName' },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (c: string) => <Tag color={categoryColors[c] || 'default'}>
        {c === 'furniture' && '家具' || c === 'appliance' && '电器' || c === 'equipment' && '设备' || '其他'}
      </Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: string) => <Tag color={statusColors[s] || 'default'}>
        {s === 'normal' && '正常' || s === 'damaged' && '损坏' || s === 'maintaining' && '维护中' || s === 'scrap' && '已报废'}
      </Tag>,
    },
    { title: '价值', dataIndex: 'value', key: 'value', width: 100, render: (v: number) => `¥${v?.toLocaleString() || 0}` },
    { title: '房间', key: 'room', width: 120, render: (_: any, r: Asset) => r.room?.roomNumber || '-' },
    { title: '责任人', key: 'person', width: 100, render: (_: any, r: Asset) => r.responsiblePerson?.realName || '-' },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, r: Asset) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(r); form.setFieldsValue(r); setModalVisible(true); }}>编辑</Button>
          {r.status !== 'scrap' && (
            <Popconfirm title="确定报废此资产？" onConfirm={() => handleScrap(r.id)}>
              <Button size="small" danger>报废</Button>
            </Popconfirm>
          )}
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="资产管理">
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder="搜索资产名称/编码"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Select placeholder="分类筛选" allowClear onChange={setCategoryFilter} style={{ width: 120 }}>
            <Option value="furniture">家具</Option>
            <Option value="appliance">电器</Option>
            <Option value="equipment">设备</Option>
            <Option value="other">其他</Option>
          </Select>
          <Select placeholder="状态筛选" allowClear onChange={setStatusFilter} style={{ width: 120 }}>
            <Option value="normal">正常</Option>
            <Option value="damaged">损坏</Option>
            <Option value="maintaining">维护中</Option>
            <Option value="scrap">已报废</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); form.resetFields(); setModalVisible(true); }}>
            新增资产
          </Button>
        </Space>

        <Table columns={columns} dataSource={data} loading={loading} rowKey="id" pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }} />
      </Card>

      <Modal
        title={editingItem ? '编辑资产' : '新增资产'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="assetCode" label="资产编码" rules={[{ required: true, message: '请输入资产编码' }]}>
            <Input placeholder="例如：AC-2024-001" />
          </Form.Item>
          <Form.Item name="assetName" label="资产名称" rules={[{ required: true, message: '请输入资产名称' }]}>
            <Input placeholder="例如：空调" />
          </Form.Item>
          <Form.Item name="roomId" label="房间 ID" rules={[{ required: !editingItem, message: '请选择房间' }]}>
            <Input placeholder="请输入房间 ID" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select>
              <Option value="furniture">家具</Option>
              <Option value="appliance">电器</Option>
              <Option value="equipment">设备</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>
          <Form.Item name="specification" label="规格型号">
            <Input placeholder="例如：KFR-35GW" />
          </Form.Item>
          <Form.Item name="value" label="价值 (元)">
            <Input type="number" placeholder="0.00" />
          </Form.Item>
          <Form.Item name="purchaseDate" label="购买日期">
            <Input type="date" />
          </Form.Item>
          <Form.Item name="responsiblePersonId" label="责任人 ID">
            <Input placeholder="请输入责任人 ID" />
          </Form.Item>
          <Form.Item name="locationDescription" label="位置描述">
            <TextArea placeholder="例如：会议室角落" rows={2} />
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

export default AssetList;
