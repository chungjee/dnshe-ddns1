import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Card, message, Divider, Spin } from 'antd'
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { authService } from '@/services'
import { login as ssoLogin } from '@/services/sso'
import { useStore } from '@/store/auth'

interface LoginForm {
  username: string
  password: string
}

interface SSOLoginData {
  user: {
    id: number
    username: string
    realName: string
    email: string
    userType: string
    role: {
      id: number
      code: string
      name: string
    }
  }
  token: string
}

const Login: React.FC = () => {
  const navigate = useNavigate()
  const login = useStore((state) => state.login)
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [ssoLoading, setSsoLoading] = useState(false)

  const handleSsoLogin = async () => {
    console.log('[LOGIN-PAGE] SSO 登录按钮被点击')
    setSsoLoading(true)
    try {
      console.log('[LOGIN-PAGE] 调用 ssoLogin()')
      await ssoLogin()
      console.log('[LOGIN-PAGE] ssoLogin() 执行完成')
    } catch (error: any) {
      console.log('[LOGIN-PAGE] SSO 登录失败:', error.message)
      setSsoLoading(false)
      message.error(error.message || 'SSO 登录失败，请重试')
    }
  }

  useEffect(() => {
    console.log('[LOGIN-PAGE] 页面加载完成')
    console.log('[LOGIN-PAGE] window.SYNOSSO:', (window as any).SYNOSSO)

    // 暴露 handleSsoLogin 到 window 用于调试
    ;(window as any).triggerSSOLogin = handleSsoLogin

    const handleSSOSuccess = (event: CustomEvent<SSOLoginData>) => {
      const { user, token } = event.detail
      login(user, token)
      message.success('SSO 登录成功')
      setSsoLoading(false)
      navigate('/')
    }

    window.addEventListener('sso-login-success', handleSSOSuccess as EventListener)

    return () => {
      window.removeEventListener('sso-login-success', handleSSOSuccess as EventListener)
      delete (window as any).triggerSSOLogin
    }
  }, [login, navigate])

  const handleSubmit = async (values: LoginForm) => {
    try {
      setLoading(true)
      const response = await authService.login(values)
      login(response.user, response.access_token)
      message.success('登录成功')
      navigate('/')
    } catch (error: any) {
      message.error(error.response?.data?.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    }}>
      <Spin spinning={loading || ssoLoading}>
        <Card style={{ width: 400 }} title="高校房屋管理信息系统">
          <Button 
            type="primary" 
            size="large" 
            block 
            icon={<SafetyCertificateOutlined />}
            onClick={handleSsoLogin}
            loading={ssoLoading}
            style={{ marginBottom: 16, background: '#1890ff' }}
          >
            统一身份认证登录
          </Button>
          
          <Divider>或使用本地账号登录</Divider>
          
          <Form form={form} onFinish={handleSubmit} autoComplete="off">
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="用户名" size="large" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" size="large" block loading={loading}>
                登录
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Spin>
    </div>
  )
}

export default Login
