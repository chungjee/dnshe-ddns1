import React, { useState } from 'react'
import { Form, Input, Button, Select, message } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons'

const { Option } = Select

interface SsoRegisterFormProps {
  ssoUserName: string
  onSendEmailCode: (email: string) => Promise<void>
  onVerifyEmailCode: (email: string, code: string) => Promise<void>
  onSubmit: (data: any) => Promise<void>
}

interface RegisterFormData {
  username: string
  password: string
  confirmPassword: string
  realName: string
  email: string
  verifyCode: string
  userType: string
  phone?: string
}

const SsoRegisterForm: React.FC<SsoRegisterFormProps> = ({
  ssoUserName,
  onSendEmailCode,
  onVerifyEmailCode,
  onSubmit,
}) => {
  const [form] = Form.useForm<RegisterFormData>()
  const [submitting, setSubmitting] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)
  const [verifyCodeSending, setVerifyCodeSending] = useState(false)
  const [countdown, setCountdown] = useState(0)

  const handleSendCode = async () => {
    try {
      const email = form.getFieldValue('email')
      if (!email) {
        message.warning('请先输入邮箱')
        return
      }
      
      setVerifyCodeSending(true)
      await onSendEmailCode(email)
      setEmailSent(true)
      
      // 倒计时
      let count = 60
      setCountdown(count)
      const timer = setInterval(() => {
        count--
        setCountdown(count)
        if (count <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    } catch (error: any) {
      message.error(error.message || '发送失败')
    } finally {
      setVerifyCodeSending(false)
    }
  }

  const handleVerifyCode = async () => {
    try {
      const email = form.getFieldValue('email')
      const code = form.getFieldValue('verifyCode')
      if (!email || !code) {
        message.warning('请输入邮箱和验证码')
        return
      }
      
      await onVerifyEmailCode(email, code)
      setEmailVerified(true)
      message.success('验证成功')
    } catch (error: any) {
      message.error(error.message || '验证失败')
    }
  }

  const handleSubmit = async (values: RegisterFormData) => {
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }

    if (!emailVerified) {
      message.warning('请先完成邮箱验证')
      return
    }

    setSubmitting(true)
    try {
      const { confirmPassword, verifyCode, ...submitData } = values
      await onSubmit({ ...submitData, emailVerified })
    } catch (error: any) {
      message.error(error.response?.data?.message || error.message || '注册失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Form form={form} onFinish={handleSubmit} layout="vertical" autoComplete="off">
      <Form.Item
        label="SSO 用户名"
        initialValue={ssoUserName}
      >
        <Input disabled value={ssoUserName} />
      </Form.Item>

      <Form.Item
        name="username"
        label="用户名"
        rules={[
          { required: true, message: '请输入用户名' },
          { min: 3, message: '用户名长度不能少于 3 位' },
        ]}
      >
        <Input prefix={<UserOutlined />} placeholder="请输入用户名" />
      </Form.Item>

      <Form.Item
        name="password"
        label="密码"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码长度不能少于 6 位' },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
      </Form.Item>

      <Form.Item
        name="confirmPassword"
        label="确认密码"
        dependencies={['password']}
        rules={[
          { required: true, message: '请确认密码' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve()
              }
              return Promise.reject(new Error('两次输入的密码不一致'))
            },
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="请再次输入密码" />
      </Form.Item>

      <Form.Item
        name="realName"
        label="真实姓名"
        rules={[{ required: true, message: '请输入真实姓名' }]}
      >
        <Input placeholder="请输入真实姓名" />
      </Form.Item>

      <Form.Item
        name="email"
        label="邮箱"
        rules={[
          { required: true, message: '请输入邮箱' },
          { type: 'email', message: '邮箱格式不正确' },
        ]}
      >
        <Input
          prefix={<MailOutlined />}
          placeholder="请输入邮箱"
          disabled={emailVerified}
        />
      </Form.Item>

      <Form.Item label="邮箱验证码">
        <div style={{ display: 'flex', gap: 8 }}>
          <Form.Item
            name="verifyCode"
            noStyle
            rules={[{ required: !emailVerified, message: '请输入验证码' }]}
          >
            <Input placeholder="6 位验证码" disabled={emailVerified} style={{ flex: 1 }} />
          </Form.Item>
          <Button
            type="primary"
            onClick={handleSendCode}
            loading={verifyCodeSending}
            disabled={emailSent && countdown > 0 || emailVerified}
          >
            {emailVerified ? '已验证' : countdown > 0 ? `${countdown}s` : '发送验证码'}
          </Button>
          <Button
            onClick={handleVerifyCode}
            disabled={!emailSent || emailVerified}
          >
            验证
          </Button>
        </div>
      </Form.Item>

      <Form.Item
        name="userType"
        label="用户类型"
        rules={[{ required: true, message: '请选择用户类型' }]}
        initialValue="student"
      >
        <Select placeholder="请选择用户类型">
          <Option value="student">学生</Option>
          <Option value="faculty">教职工</Option>
          <Option value="staff">行政人员</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="phone"
        label="手机号"
      >
        <Input prefix={<PhoneOutlined />} placeholder="请输入手机号（选填）" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          注册并绑定
        </Button>
      </Form.Item>
    </Form>
  )
}

export default SsoRegisterForm
