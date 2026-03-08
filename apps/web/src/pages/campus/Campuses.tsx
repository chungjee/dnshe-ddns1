import React from 'react'
import { Table, Card, Button, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

const Campuses: React.FC = () => {
  return (
    <Card title="校区管理">
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />}>
          新增校区
        </Button>
      </Space>
      <Table
        columns={[
          { title: '校区编码', dataIndex: 'code' },
          { title: '校区名称', dataIndex: 'name' },
          { title: '地址', dataIndex: 'address' },
          { title: '状态', dataIndex: 'status' },
          {
            title: '操作',
            render: () => (
              <Space>
                <Button size="small">编辑</Button>
                <Button size="small" danger>
                  删除
                </Button>
              </Space>
            ),
          },
        ]}
        dataSource={[]}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </Card>
  )
}

export default Campuses
