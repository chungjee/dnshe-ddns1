import React from 'react'
import { Card, Row, Col, Statistic } from 'antd'
import {
  HomeOutlined,
  TeamOutlined,
  FileTextOutlined,
  ToolOutlined,
} from '@ant-design/icons'

const Dashboard: React.FC = () => {
  return (
    <div>
      <h2>工作台</h2>
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总房间数"
              value={1268}
              prefix={<HomeOutlined />}
              suffix="间"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已入住房间"
              value={856}
              prefix={<TeamOutlined />}
              suffix="间"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="有效合同"
              value={234}
              prefix={<FileTextOutlined />}
              suffix="份"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待处理报修"
              value={12}
              prefix={<ToolOutlined />}
              suffix="单"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
