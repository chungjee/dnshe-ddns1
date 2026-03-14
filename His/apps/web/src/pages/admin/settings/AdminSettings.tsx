import React, { useState, useEffect } from 'react';
import { Card, Form, Input, InputNumber, Switch, Button, Space, message, Divider } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import axios from 'axios';

const AdminSettings: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [passwordPolicyForm] = Form.useForm();
  const [notificationForm] = Form.useForm();

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const [basicRes, policyRes, notifyRes] = await Promise.all([
        axios.get('/api/v1/admin/settings/basic', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('/api/v1/admin/security/password-policy', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('/api/v1/admin/settings/notification', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      form.setFieldsValue(basicRes.data);
      passwordPolicyForm.setFieldsValue(policyRes.data);
      notificationForm.setFieldsValue(notifyRes.data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveBasic = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/v1/admin/settings/basic', values, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('基础配置已保存');
    } catch (error: any) {
      message.error(error.response?.data?.message || '保存失败');
    }
  };

  const handleSavePasswordPolicy = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/admin/security/password-policy', values, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('密码策略已保存');
    } catch (error: any) {
      message.error(error.response?.data?.message || '保存失败');
    }
  };

  const handleSaveNotification = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/v1/admin/settings/notification', values, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('通知配置已保存');
    } catch (error: any) {
      message.error(error.response?.data?.message || '保存失败');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <Card title="系统配置" loading={loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveBasic}
          initialValues={{
            systemName: '房屋管理系统',
            sessionTimeout: 7200,
          }}
        >
          <h3>基础配置</h3>
          <Form.Item
            name="systemName"
            label="系统名称"
            rules={[{ required: true, message: '请输入系统名称' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="sessionTimeout"
            label="会话超时时间（秒）"
            rules={[{ required: true, message: '请输入会话超时时间' }]}
          >
            <InputNumber min={300} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
              保存基础配置
            </Button>
          </Form.Item>
        </Form>

        <Divider />

        <Form
          form={passwordPolicyForm}
          layout="vertical"
          onFinish={handleSavePasswordPolicy}
          initialValues={{
            minLength: 6,
            requireUppercase: false,
            requireNumber: false,
          }}
        >
          <h3>密码策略</h3>
          <Form.Item
            name="minLength"
            label="最小长度"
            rules={[{ required: true, message: '请输入最小长度' }]}
          >
            <InputNumber min={4} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="requireUppercase"
            label="要求大写字母"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="requireNumber"
            label="要求数字"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
              保存密码策略
            </Button>
          </Form.Item>
        </Form>

        <Divider />

        <Form
          form={notificationForm}
          layout="vertical"
          onFinish={handleSaveNotification}
          initialValues={{
            mailEnabled: false,
            mailPort: 587,
          }}
        >
          <h3>邮件通知配置</h3>
          <Form.Item
            name="mailEnabled"
            label="启用邮件通知"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="mailHost"
            label="SMTP 服务器"
            rules={[{ required: true, message: '请输入 SMTP 服务器' }]}
          >
            <Input placeholder="smtp.example.com" disabled={false} />
          </Form.Item>
          <Form.Item
            name="mailPort"
            label="SMTP 端口"
            rules={[{ required: true, message: '请输入 SMTP 端口' }]}
          >
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
              保存通知配置
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default AdminSettings;
