import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Tag, Popconfirm, message, Modal, Form, Input, Tree } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
import axios from 'axios';

interface Role {
  id: number;
  name: string;
  code: string;
  description: string;
  permissions: string[];
  userCount?: number;
}

interface Permission {
  id: number;
  code: string;
  name: string;
  type: string;
  parentId?: number;
  children?: Permission[];
  key?: number;
}

const AdminRoles: React.FC = () => {
  const [data, setData] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
  const [form] = Form.useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/admin/roles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(response.data.data || []);
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/admin/permissions/tree', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPermissions(response.data || []);
    } catch (error: any) {
      console.error('Failed to fetch permissions:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      if (editingItem) {
        await axios.put(`/api/v1/admin/roles/${editingItem.id}`, values, {
          headers: { Authorization: `Bearer ${token}` },
        });
        message.success('更新成功');
      } else {
        await axios.post('/api/v1/admin/roles', values, {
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
      await axios.delete(`/api/v1/admin/roles/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('删除成功');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleEdit = (record: Role) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handlePermissions = async (record: Role) => {
    setEditingItem(record);
    await fetchPermissions();
    setSelectedPermissions((record.permissions || []).map(p => typeof p === 'string' ? parseInt(p) : p));
    setPermissionModalVisible(true);
  };

  const handleSavePermissions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!editingItem) return;
      
      await axios.post(`/api/v1/admin/roles/${editingItem.id}/permissions`, {
        permissionIds: selectedPermissions,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('权限更新成功');
      setPermissionModalVisible(false);
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const permissionTreeData = permissions.map(p => ({
    ...p,
    key: p.id,
    children: p.children?.map(c => ({ ...c, key: c.id })) || [],
  }));

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '角色编码',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '权限数',
      key: 'permissions',
      width: 100,
      render: (_: any, record: Role) => (
        <Tag color="blue">{record.permissions?.length || 0} 个</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: Role) => (
        <Space>
          <Button
            size="small"
            icon={<SettingOutlined />}
            onClick={() => handlePermissions(record)}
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
            title="确定删除此角色吗？"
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
      <Card title="角色管理">
        <Space style={{ marginBottom: 16 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingItem(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增角色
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
        title={editingItem ? '编辑角色' : '新增角色'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="角色名称"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="请输入角色名称" />
          </Form.Item>
          <Form.Item
            name="code"
            label="角色编码"
            rules={[{ required: true, message: '请输入角色编码' }]}
          >
            <Input placeholder="请输入角色编码" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">确定</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="配置权限"
        open={permissionModalVisible}
        onCancel={() => setPermissionModalVisible(false)}
        onOk={handleSavePermissions}
        width={600}
      >
        <Tree
          checkable
          checkedKeys={selectedPermissions}
          onCheck={(checked: any) => setSelectedPermissions(checked)}
          treeData={permissionTreeData as any}
        />
      </Modal>
    </div>
  );
};

export default AdminRoles;
