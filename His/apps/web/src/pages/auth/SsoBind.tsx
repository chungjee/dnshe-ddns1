import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Card, Tabs, message, Spin, Alert } from 'antd'
import { SafetyCertificateOutlined } from '@ant-design/icons'
import {
  verifySsoToken,
  verifyHisCredentials,
  bindHisAccount,
  sendEmailCode,
  verifyEmailCode,
  registerAndBind,
} from '@/services/sso'
import { useStore } from '@/store/auth'
import SsoBindForm from './SsoBindForm'
import SsoRegisterForm from './SsoRegisterForm'

interface SsoUserData {
  ssoUserId: number
  ssoUserName: string
}

const SsoBind: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useStore((state) => state.login)
  
  const [loading, setLoading] = useState(true)
  const [ssoData, setSsoData] = useState<SsoUserData | null>(null)
  const [tempToken, setTempToken] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'bind' | 'register'>('bind')
  const [emailVerified, setEmailVerified] = useState(false)

  useEffect(() => {
    initSsoBind()
  }, [])

  const initSsoBind = async () => {
    try {
      const hash = location.hash
      console.log('[SSO-BIND] Hash:', hash)
      
      if (!hash || !hash.includes('access_token=')) {
        message.warning('请通过 SSO 登录访问此页面')
        setTimeout(() => navigate('/login'), 2000)
        return
      }

      const params = new URLSearchParams(hash.substring(1))
      const accessToken = params.get('access_token')
      
      if (!accessToken) {
        message.error('access_token 无效')
        setTimeout(() => navigate('/login'), 2000)
        return
      }

      console.log('[SSO-BIND] 验证 token:', accessToken.substring(0, 20) + '...')
      const result = await verifySsoToken(accessToken)
      console.log('[SSO-BIND] 验证结果:', result)
      
      if (result.data.hasMapping && result.data.token) {
        message.success('SSO 登录成功')
        login(result.data.user, result.data.token)
        navigate('/')
        return
      }

      setSsoData({
        ssoUserId: result.data.ssoUserId,
        ssoUserName: result.data.ssoUserName,
      })

      // 生成临时 token（Base64 编码）
      const mockTempToken = btoa(JSON.stringify({
        ssoUserId: result.data.ssoUserId,
        ssoUserName: result.data.ssoUserName,
        timestamp: Date.now(),
      }))
      setTempToken(mockTempToken)
      setLoading(false)
      
    } catch (error: any) {
      console.error('[SSO-BIND] 初始化失败:', error)
      message.error(error.response?.data?.message || 'SSO 验证失败')
      setTimeout(() => navigate('/login'), 2000)
    }
  }

  const handleBind = async (hisUserId: number, hisUsername: string, password: string) => {
    try {
      await verifyHisCredentials(hisUsername, password)
      const result = await bindHisAccount(tempToken, hisUserId, hisUsername)
      if (result.success) {
        message.success('绑定成功')
        login(result.data.user, result.data.token)
        navigate('/')
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || error.message || '绑定失败')
      throw error
    }
  }

  const handleRegister = async (data: any) => {
    try {
      const result = await registerAndBind(tempToken, {
        ...data,
        emailVerified,
      })
      if (result.success) {
        message.success('注册并绑定成功')
        login(result.data.user, result.data.token)
        navigate('/')
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || error.message || '注册失败')
      throw error
    }
  }

  const handleSendEmailCode = async (email: string) => {
    await sendEmailCode(tempToken, email)
    message.success('验证码已发送')
  }

  const handleVerifyEmailCode = async (email: string, code: string) => {
    await verifyEmailCode(tempToken, email, code)
    setEmailVerified(true)
    message.success('验证成功')
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  if (!ssoData) {
    return null
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    }}>
      <Card
        style={{ width: 500 }}
        title={
          <div style={{ textAlign: 'center' }}>
            <SafetyCertificateOutlined style={{ fontSize: 24, color: '#1890ff' }} />
            <div style={{ marginTop: 8 }}>SSO 账号绑定</div>
          </div>
        }
      >
        <Alert
          type="info"
          message={`SSO 用户：${ssoData.ssoUserName}`}
          style={{ marginBottom: 16 }}
        />

        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as 'bind' | 'register')}
          items={[
            {
              key: 'bind',
              label: '绑定现有账号',
              children: (
                <SsoBindForm
                  ssoUserName={ssoData.ssoUserName}
                  onSubmit={handleBind}
                />
              ),
            },
            {
              key: 'register',
              label: '注册新账号',
              children: (
                <SsoRegisterForm
                  ssoUserName={ssoData.ssoUserName}
                  onSendEmailCode={handleSendEmailCode}
                  onVerifyEmailCode={handleVerifyEmailCode}
                  onSubmit={handleRegister}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  )
}

export default SsoBind
