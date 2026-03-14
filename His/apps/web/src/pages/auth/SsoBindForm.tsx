import React, { useState } from 'react'
import { Form, Input, Button, message, Alert } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'

interface SsoBindFormProps {
  ssoUserName: string
  onSubmit: (hisUserId: number, hisUsername: string, password: string) => Promise<void>
}

interface BindFormData {
  username: string
  password: string
}

const SsoBindForm: React.FC<SsoBindFormProps> = ({ ssoUserName, onSubmit }) => {
  const [form] = Form.useForm<BindFormData>()
  const [submitting, setSubmitting] = useState(false)
  const [verifiedUserInfo, setVerifiedUserInfo] = useState<{ id: number; username: string; realName: string } | null>(null)

  const handleVerify = async () => {
    try {
      const values = await form.validateFields(['username', 'password'])
      setSubmitting(true)
      
      // 这里调用验证 API，但实际应该是 onSubmit 内部调用
      // 为简化，直接调用 onSubmit
      await onSubmit(0, values.username, values.password)
    } catch (error: any) {
      if (error.fields) {
        // 表单验证失败
        return
      }
      message.error(error.response?.data?.message || error.message || '验证失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Form form={form} layout="vertical" autoComplete="off" onFinish={handleVerify}>
      <Form.Item
        label="SSO 用户名"
        initialValue={ssoUserName}
      >
        <Input disabled value={ssoUserName} />
      </Form.Item>

      <Form.Item
        name="username"
        label="HIS 系统用户名"
        rules={[
          { required: true, message: '请输入 HIS 系统用户名' },
          { min: 3, message: '用户名长度不能少于 3 位' },
        ]}
      >
        <Input prefix={<UserOutlined />} placeholder="请输入 HIS 系统用户名" />
      </Form.Item>

      <Form.Item
        name="password"
        label="HIS 系统密码"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码长度不能少于 6 位' },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
      </Form.Item>

      {verifiedUserInfo && (
        <Alert
          type="success"
          message={`找到用户：${verifiedUserInfo.realName} (${verifiedUserInfo.username})`}
          style={{ marginBottom: 16 }}
        />
      )}

      <Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          验证并绑定
        </Button>
      </Form.Item>

      <Alert
        type="info"
        message="绑定后，您可以使用 SSO 账号直接登录系统"
        style={{ marginTop: 16 }}
      />
    </Form>
  )
}

export default SsoBindForm
