import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Select, message, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { floorService, buildingService, Floor, Building } from '@/services'

const Floors: React.FC = () => {
  const [data, setData] = useState<Floor[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [buildingId, setBuildingId] = useState<number | undefined>(undefined)
  const [buildings, setBuildings] = useState<Building[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<Floor | null>(null)
  const [form] = Form.useForm()

  const fetchBuildings = async () => {
    try {
      const response = await buildingService.findAll({ limit: 100 })
      setBuildings(response.data)
    } catch (error: any) {
      message.error('加载楼栋列表失败')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await floorService.findAll({
        page,
        limit: pageSize,
        buildingId,
      })
      setData(response.data)
      setTotal(response.total)
    } catch (error: any) {
      message.error(error.response?.data?.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBuildings()
  }, [])

  useEffect(() => {
    fetchData()
  }, [page, pageSize, buildingId])

  const handleCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: Floor) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      buildingId: record.buildingId,
    })
    setModalVisible(true)
  }

  const handleDelete = (record: Floor) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除楼层"${record.floorNumber}"吗？`,
      onOk: async () => {
        try {
          await floorService.remove(record.id)
          message.success('删除成功')
          fetchData()
        } catch (error: any) {
          message.error(error.response?.data?.message || '删除失败')
        }
      },
    })
  }

  const handleSubmit = async (values: any) => {
    try {
      if (editingItem) {
        await floorService.update(editingItem.id, values)
        message.success('更新成功')
      } else {
        await floorService.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: '楼层号', dataIndex: 'floorNumber', key: 'floorNumber', width: 100 },
    { title: '所属楼栋', dataIndex: ['building', 'name'], key: 'building', width: 200 },
    { title: '房间数', dataIndex: 'roomCount', key: 'roomCount', width: 80 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <span style={{ color: status === 'active' ? '#52c41a' : '#d9d9d9' }}>
          {status === 'active' ? '启用' : '停用'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: Floor) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ]

  const buildingOptions = buildings.map((b) => ({
    value: b.id,
    label: `${b.name} (${b.code})`,
  }))

  return (
    <>
      <Card
        title="楼层管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增楼层
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="选择楼栋"
            allowClear
            style={{ width: 300 }}
            value={buildingId}
            onChange={setBuildingId}
            options={buildingOptions}
          />
        </Space>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, pageSize) => {
              setPage(page)
              setPageSize(pageSize)
            },
          }}
        />
      </Card>

      <Modal
        title={editingItem ? '编辑楼层' : '新增楼层'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'active' }}
        >
          <Form.Item
            name="buildingId"
            label="所属楼栋"
            rules={[{ required: true, message: '请选择楼栋' }]}
          >
            <Select placeholder="请选择楼栋" options={buildingOptions} />
          </Form.Item>
          <Form.Item
            name="floorNumber"
            label="楼层号"
            rules={[{ required: true, message: '请输入楼层号' }]}
          >
            <InputNumber placeholder="请输入楼层号" min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="roomCount" label="房间数">
            <InputNumber placeholder="请输入房间数" min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="active">启用</Select.Option>
              <Select.Option value="inactive">停用</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                确定
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default Floors
