import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Spin } from 'antd'
import { exchangeToken } from '@/services/sso'
import { useStore } from '@/store/auth'

const SsoCallback: React.FC = () => {
  const navigate = useNavigate()
  const login = useStore((state) => state.login)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleCallback = async () => {
      const hash = window.location.hash
      if (!hash || !hash.includes('access_token=')) {
        message.error('未获取到 access_token，SSO 登录失败')
        navigate('/login')
        return
      }

      const params = new URLSearchParams(hash.substring(1))
      const accessToken = params.get('access_token')

      if (!accessToken) {
        message.error('未获取到 access_token，SSO 登录失败')
        navigate('/login')
        return
      }

      try {
        console.log('SSO: 正在交换 token...')
        const response = await exchangeToken(accessToken)

        if (response.success) {
          console.log('SSO: 登录成功，用户:', response.data.user)
          login(response.data.user, response.data.token)
          message.success('SSO 登录成功')
          navigate('/')
        }
      } catch (error: any) {
        console.error('SSO 登录错误:', error)
        
        if (error.response?.status === 401) {
          message.error('用户未在系统中注册，请联系管理员')
        } else if (error.message?.includes('access_token')) {
          message.error('Token 验证失败，请重新登录')
        } else {
          message.error(error.message || 'SSO 登录失败，请重试')
        }
        navigate('/login')
      } finally {
        setLoading(false)
        window.history.replaceState({}, '', window.location.pathname)
      }
    }

    handleCallback()
  }, [login, navigate])

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    }}>
      <Spin spinning={loading} tip="SSO 登录中..." size="large" />
    </div>
  )
}

export default SsoCallback
