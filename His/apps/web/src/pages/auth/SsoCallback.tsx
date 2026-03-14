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
      console.log('SsoCallback 组件已实例化')
      console.log('SSO Callback - window.location.href:', window.location.href)
      console.log('SSO Callback - window.location.hash:', window.location.hash)

      const hash = window.location.hash
      console.log('SSO Callback - final hash:', hash)

      if (!hash || hash.length < 2) {
        console.error('SSO: No hash found in URL')
        message.error('未获取到 access_token，SSO 登录失败')
        setTimeout(() => navigate('/login'), 1000)
        return
      }

      const params = new URLSearchParams(hash.substring(1))
      const accessToken = params.get('access_token')
      const state = params.get('state')

      console.log('SSO Callback - has access_token:', !!accessToken)
      console.log('SSO Callback - state:', state)
      console.log('SSO Callback - access_token value:', accessToken)

      if (!accessToken) {
        console.error('SSO: access_token is missing')
        message.error('缺少 access_token 参数')
        setTimeout(() => navigate('/login'), 1000)
        return
      }

      const storedState = localStorage.getItem('sso_state')
      console.log('SSO Callback - storedState:', storedState)

      if (storedState && state && storedState !== state) {
        console.error('SSO: State mismatch', { stored: storedState, received: state })
        message.error('SSO 状态参数无效')
        setTimeout(() => navigate('/login'), 1000)
        return
      }

      localStorage.removeItem('sso_state')

      try {
        console.log('SSO: 正在交换 token...')
        console.log('SSO: Calling exchangeToken with access_token:', accessToken.substring(0, 20) + '...')
        const response = await exchangeToken(accessToken)
        console.log('SSO: 交换 token 响应:', response)

        if (response.success) {
          console.log('SSO: 登录成功，用户:', response.data.user)
          login(response.data.user, response.data.token)
          message.success('SSO 登录成功')
          setTimeout(() => navigate('/'), 500)
        }
      } catch (error: any) {
        console.error('SSO 登录错误:', error)
        console.error('SSO 错误详情:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        })
        
        // 如果是 401 错误（无映射），跳转到绑定页面
        if (error.response?.status === 401 && error.response?.data?.message?.includes('未在')) {
          console.log('检测到无映射，跳转到绑定页面')
          // 保留 access_token 在 hash 中
          const redirectUrl = '/auth/sso/bind' + window.location.hash
          console.log('重定向到:', redirectUrl)
          window.location.replace(redirectUrl)
          return
        }
        
        if (error.message?.includes('access_token')) {
          message.error('Token 验证失败，请重新登录')
        } else {
          message.error(error.message || 'SSO 登录失败，请重试')
        }
        setTimeout(() => navigate('/login'), 1000)
      } finally {
        setLoading(false)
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
      <Spin spinning={loading} size="large" />
    </div>
  )
}

export default SsoCallback
