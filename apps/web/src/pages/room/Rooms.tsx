import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { roomService, buildingService, floorService, Room, Building, Floor } from '@/services'

const Rooms: React.FC = () => {
  const [data, setData] = useState<Room[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [buildingId, setBuildingId] = useState<number | undefined>(undefined)
  const [floorId, setFloorId] = useState<number | undefined>(undefined)
  const [buildings, setBuildings] = useState<Building[]>([])
  const [floors, setFloors] = useState<Floor[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<Room | null>(null)
  const [form] = Form.useForm()

  const fetchBuildings = async () => {
    try {
      const response = await buildingService.findAll({ limit: 100 })
      setBuildings(response.data)
    } catch (error: any) {
      message.error('加载楼栋列表失败')
    }
  }

  const fetchFloors = async () => {
    if (!buildingId) {
      setFloors([])
      if (floorId) setFloorId(undefined)
      return
    }
    try {
      const response = await floorService.findAll({ buildingId, limit: 100 })
      setFloors(response.data)
    } catch (error: any) {
      message.error('加载楼层列表失败')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await roomService.findAll({
        page,
        limit: pageSize,
        keyword: keyword || undefined,
        buildingId,
        floorId,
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
    fetchFloors()
  }, [buildingId])

  useEffect(() => {
    fetchData()
  }, [page, pageSize, keyword, buildingId, floorId])

  const handleCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: Room) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      buildingId: record.buildingId,
      floorId: record.floorId,
    })
    setModalVisible(true)
  }

  const handleDelete = (record: Room) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除房间"${record.roomNumber}"吗？`,
      onOk: async () => {
        try {
          await roomService.remove(record.id)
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
        await roomService.update(editingItem.id, values)
        message.success('更新成功')
      } else {
        await roomService.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: '房间号', dataIndex: 'roomNumber', key: 'roomNumber', width: 120 },
    { title: '房间名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '所属楼栋', dataIndex: ['building', 'name'], key: 'building', width: 150 },
    { title: '楼层', dataIndex: ['floor', 'floorNumber'], key: 'floor', width: 80 },
    { title: '面积 (㎡)', dataIndex: 'area', key: 'area', width: 80 },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          office: '办公用房',
          dormitory: '学生宿舍',
          commercial: '商业用房',
          other: '其他',
        }
        return typeMap[type] || type
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          available: { color: '#52c41a', text: '空闲' },
          occupied: { color: '#1890ff', text: '已占用' },
          maintenance: { color: '#faad14', text: '维修中' },
        }
        const s = statusMap[status] || { color: '#d9d9d9', text: status }
        return <span style={{ color: s.color }}>{s.text}</span>
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: Room) => (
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
    label: b.name,
  }))

  const floorOptions = floors.map((f) => ({
    value: f.id,
    label: `${f.floorNumber}层`,
  }))

  return (
    <>
      <Card
        title="房间管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增房间
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Input.Search
            placeholder="搜索房间号或名称"
            allowClear
            style={{ width: 250 }}
            onSearch={setKeyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            placeholder="选择楼栋"
            allowClear
            style={{ width: 200 }}
            value={buildingId}
            onChange={(value) => {
              setBuildingId(value)
              setFloorId(undefined)
            }}
            options={buildingOptions}
          />
          <Select
            placeholder="选择楼层"
            allowClear
            style={{ width: 150 }}
            value={floorId}
            onChange={setFloorId}
            options={floorOptions}
            disabled={!buildingId}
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
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingItem ? '编辑房间' : '新增房间'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'available', type: 'office' }}
        >
          <Form.Item
            name="buildingId"
            label="所属楼栋"
            rules={[{ required: true, message: '请选择楼栋' }]}
          >
            <Select
              placeholder="请选择楼栋"
              options={buildingOptions}
              onChange={() => {
                form.setFieldsValue({ floorId: undefined })
              }}
            />
          </Form.Item>
          <Form.Item
            name="floorId"
            label="所属楼层"
            rules={[{ required: true, message: '请选择楼层' }]}
          >
            <Select placeholder="请选择楼层" options={floorOptions} disabled={!buildingId} />
          </Form.Item>
          <Form.Item
            name="roomNumber"
            label="房间号"
            rules={[{ required: true, message: '请输入房间号' }]}
          >
            <Input placeholder="请输入房间号" />
          </Form.Item>
          <Form.Item name="name" label="房间名称">
            <Input placeholder="请输入房间名称" />
          </Form.Item>
          <Form.Item name="area" label="面积 (㎡)">
            <InputNumber placeholder="请输入面积" min={0} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="type"
            label="房间类型"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="office">办公用房</Select.Option>
              <Select.Option value="dormitory">学生宿舍</Select.Option>
              <Select.Option value="commercial">商业用房</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="available">空闲</Select.Option>
              <Select.Option value="occupied">已占用</Select.Option>
              <Select.Option value="maintenance">维修中</Select.Option>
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

export default Rooms
