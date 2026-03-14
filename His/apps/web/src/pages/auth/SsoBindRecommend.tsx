import React from 'react'
import { Alert, Button } from 'antd'
import { UserOutlined } from '@ant-design/icons'

interface SsoBindRecommendProps {
  recommendation: {
    matchType: string
    user: {
      id: number
      username: string
      realName: string
      email?: string
    } | null
  }
  onSelect: () => void
}

const SsoBindRecommend: React.FC<SsoBindRecommendProps> = ({ recommendation, onSelect }) => {
  if (!recommendation || !recommendation.user) {
    return null
  }

  const user = recommendation.user

  const getMatchMessage = () => {
    switch (recommendation.matchType) {
      case 'username':
        return `检测到同名账号 "${user.username}"`
      case 'email':
        return `检测到同邮箱账号 "${user.email}"`
      default:
        return '检测到匹配的账号'
    }
  }

  return (
    <Alert
      type="success"
      message={
        <div>
          <div style={{ marginBottom: 8 }}>
            <UserOutlined /> {getMatchMessage()}
          </div>
          <div style={{ fontSize: 14, color: '#666' }}>
            用户名：{user.username} | 姓名：{user.realName}
          </div>
          <Button
            type="link"
            onClick={onSelect}
            style={{ padding: 0, marginTop: 8 }}
          >
            选择绑定此账号 →
          </Button>
        </div>
      }
      style={{ marginBottom: 16 }}
    />
  )
}

export default SsoBindRecommend
