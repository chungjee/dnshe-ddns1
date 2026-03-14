import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Input, Select, Tag, Popconfirm, message, Modal, Form, Switch } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, KeyOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Search } = Input;
const { Option } = Select;

interface AdminUser {
  id: number;
  userId: number;
  isSuperAdmin: boolean;
  dataScope: 'all' | 'campus' | 'building' | 'self';
  campusIds?: number[];
  buildingIds?: number[];
  user: {
    id: number;
    username: string;
    realName: string;
    email: string;
    phone: string;
  };
}

const AdminUsers: React.FC = () => {
  const [data, setData] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminUser | null>(null);
  const [form] = Form.useForm();
  const [keyword, setKeyword] = useState('');
  const [dataScope, setDataScope] = useState<string>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (keyword) params.append('keyword', keyword);
      if (dataScope) params.append('dataScope', dataScope);
      
      const response = await axios.get('/api/v1/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
        params,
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
  }, [keyword, dataScope]);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      if (editingItem) {
        await axios.put(`/api/v1/admin/users/${editingItem.id}`, values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/admin/users', values, {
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
      await axios.delete(`/api/v1/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleEdit = (record: AdminUser) => {
    setEditingItem(record);
    form.setFieldsValue({
      userId: record.userId,
      isSuperAdmin: record.isSuperAdmin,
      dataScope: record.dataScope,
      campusIds: record.campusIds,
      buildingIds: record.buildingIds,
    });
    setModalVisible(true);
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '用户名',
      key: 'username',
      render: (_: any, record: AdminUser) => record.user?.username || '-',
    },
    {
      title: '姓名',
      key: 'realName',
      render: (_: any, record: AdminUser) => record.user?.realName || '-',
    },
    {
      title: '邮箱',
      key: 'email',
      render: (_: any, record: AdminUser) => record.user?.email || '-',
    },
    {
      title: '超级管理员',
      dataIndex: 'isSuperAdmin',
      key: 'isSuperAdmin',
      width: 100,
      render: (isSuperAdmin: boolean) => (
        <Tag color={isSuperAdmin ? 'red' : 'default'}>
          {isSuperAdmin ? '是' : '否'}
        </Tag>
      ),
    },
    {
      title: '数据范围',
      dataIndex: 'dataScope',
      key: 'dataScope',
      width: 100,
      render: (scope: string) => {
        const scopeMap: Record<string, string> = {
          all: '全部',
          campus: '校区',
          building: '楼栋',
          self: '个人',
        };
        return <Tag>{scopeMap[scope] || scope}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: AdminUser) => (
        <Space>
          <Button
            size="small"
            icon={<KeyOutlined />}
            onClick={() => handleEdit(record)}
          >
            权限
          </Button>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此管理员吗？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="管理员管理">
        <Space style={{ marginBottom: 16 }}>
          <Search
            placeholder="搜索用户名/姓名/邮箱"
            allowClear
            onSearch={setKeyword}
            style={{ width: 300 }}
          />
          <Select
            placeholder="数据范围"
            allowClear
            onChange={setDataScope}
            style={{ width: 150 }}
          >
            <Option value="all">全部</Option>
            <Option value="campus">校区</Option>
            <Option value="building">楼栋</Option>
            <Option value="self">个人</Option>
          </Select>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingItem(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增管理员
          </Button>
        </Space>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? '编辑管理员' : '新增管理员'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {!editingItem && (
            <Form.Item
              name="userId"
              label="用户 ID"
              rules={[{ required: true, message: '请输入用户 ID' }]}
            >
              <Input placeholder="请输入用户 ID" />
            </Form.Item>
          )}
          <Form.Item
            name="isSuperAdmin"
            label="超级管理员"
            valuePropName="checked"
            initialValue={false}
          >
            <Switch checkedChildren="是" unCheckedChildren="否" />
          </Form.Item>
          <Form.Item
            name="dataScope"
            label="数据范围"
            rules={[{ required: true, message: '请选择数据范围' }]}
            initialValue="self"
          >
            <Select>
              <Option value="all">全部数据</Option>
              <Option value="campus">校区数据</Option>
              <Option value="building">楼栋数据</Option>
              <Option value="self">个人数据</Option>
            </Select>
          </Form.Item>
          <Form.Item name="campusIds" label="可访问校区 ID 列表">
            <Input placeholder="例如：[1,2,3]" />
          </Form.Item>
          <Form.Item name="buildingIds" label="可访问楼栋 ID 列表">
            <Input placeholder="例如：[1,2,3]" />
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

export default AdminUsers;
