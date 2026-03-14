import React, { useEffect, useState, useCallback } from 'react'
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

  const fetchBuildings = useCallback(async () => {
    try {
      const response = await buildingService.findAll({ limit: 100 })
      setBuildings(response.data)
    } catch (error: any) {
      message.error('加载楼栋列表失败')
    }
  }, [])

  const fetchFloors = useCallback(async (selectedBuildingId?: number) => {
    if (selectedBuildingId) {
      // 加载特定楼栋的楼层
      try {
        const response = await floorService.findAll({ buildingId: selectedBuildingId, limit: 100 })
        setFloors(response.data)
      } catch (error: any) {
        message.error('加载楼层列表失败')
      }
    } else {
      // 加载所有楼层
      try {
        const response = await floorService.findAll({ limit: 1000 })
        setFloors(response.data)
      } catch (error: any) {
        message.error('加载楼层列表失败')
      }
    }
  }, [])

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
    fetchFloors()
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
    setFloors([])
    setModalVisible(true)
  }

  const handleEdit = (record: Room) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      buildingId: record.building?.id || record.buildingId,
      floorId: record.floor?.id || record.floorId,
    })
    if (record.building?.id || record.buildingId) {
      fetchFloors(record.building?.id || record.buildingId)
    }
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
      // 从选中的楼栋获取 campusId
      const selectedBuilding = buildings.find(b => b.id === values.buildingId)
      const submitData = {
        ...values,
        campusId: selectedBuilding?.campusId,
        // 转换数字类型
        area: values.area ? Number(values.area) : undefined,
      }
      
      if (editingItem) {
        await roomService.update(editingItem.id, submitData)
        message.success('更新成功')
      } else {
        await roomService.create(submitData)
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
    { title: '房间名称', dataIndex: 'roomName', key: 'roomName', width: 150, render: (name?: string) => name || '-' },
    { 
      title: '所属楼栋', 
      dataIndex: 'buildingId', 
      key: 'building', 
      width: 150,
      render: (buildingId: number) => {
        const building = buildings.find(b => b.id === buildingId)
        return building?.name || '-'
      },
    },
    { 
      title: '楼层', 
      dataIndex: 'floorId', 
      key: 'floor', 
      width: 80,
      render: (floorId: number) => {
        const floor = floors.find(f => f.id === floorId)
        return floor ? `${floor.floorNumber}层` : '-'
      },
    },
    { title: '面积 (㎡)', dataIndex: 'area', key: 'area', width: 80, render: (area?: number) => area ? `${area}㎡` : '-' },
    {
      title: '房间类型',
      dataIndex: 'roomType',
      key: 'roomType',
      width: 100,
      render: (roomType: string) => {
        const typeMap: Record<string, string> = {
          office: '办公',
          commercial: '商业',
          dormitory: '宿舍',
          standard: '标准间',
          single: '单人间',
          double: '双人间',
          suite: '套房',
          lab: '实验室',
          classroom: '教室',
        }
        return typeMap[roomType] || roomType
      },
    },
    {
      title: '用途类型',
      dataIndex: 'usageType',
      key: 'usageType',
      width: 100,
      render: (usageType: string) => {
        const typeMap: Record<string, string> = {
          office: '办公用房',
          staff_housing: '教职工住房',
          dormitory: '学生宿舍',
          commercial: '商业用房',
          other: '其他',
        }
        return typeMap[usageType] || usageType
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
          reserved: { color: '#722ed1', text: '已预定' },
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
            disabled={!buildingId}
          >
            {floors.map((f) => (
              <Select.Option key={f.id} value={f.id}>
                {f.floorNumber}层
              </Select.Option>
            ))}
          </Select>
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
          initialValues={{ roomType: 'office', usageType: 'office', status: 'available' }}
        >
          <Form.Item
            name="buildingId"
            label="所属楼栋"
            rules={[{ required: true, message: '请选择楼栋' }]}
          >
            <Select
              placeholder="请选择楼栋"
              options={buildingOptions}
              onChange={(value) => {
                form.setFieldsValue({ floorId: undefined })
                fetchFloors(value)
              }}
              onDropdownVisibleChange={(open) => {
                if (open && form.getFieldValue('buildingId')) {
                  fetchFloors(form.getFieldValue('buildingId'))
                }
              }}
            />
          </Form.Item>
          <Form.Item
            name="floorId"
            label="所属楼层"
            rules={[{ required: true, message: '请选择楼层' }]}
          >
            <Select 
              placeholder="请选择楼层" 
              disabled={!form.getFieldValue('buildingId')}
            >
              {floors.map((f) => (
                <Select.Option key={f.id} value={f.id}>
                  {f.floorNumber}层
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="roomNumber"
            label="房间号"
            rules={[{ required: true, message: '请输入房间号' }]}
          >
            <Input placeholder="请输入房间号" />
          </Form.Item>
          <Form.Item name="roomName" label="房间名称">
            <Input placeholder="请输入房间名称" />
          </Form.Item>
          <Form.Item name="area" label="面积 (㎡)">
            <InputNumber placeholder="请输入面积" min={0} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="roomType"
            label="房间类型"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="office">办公</Select.Option>
              <Select.Option value="commercial">商业</Select.Option>
              <Select.Option value="dormitory">宿舍</Select.Option>
              <Select.Option value="standard">标准间</Select.Option>
              <Select.Option value="single">单人间</Select.Option>
              <Select.Option value="double">双人间</Select.Option>
              <Select.Option value="suite">套房</Select.Option>
              <Select.Option value="lab">实验室</Select.Option>
              <Select.Option value="classroom">教室</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="usageType"
            label="用途类型"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="office">办公用房</Select.Option>
              <Select.Option value="staff_housing">教职工住房</Select.Option>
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
              <Select.Option value="reserved">已预定</Select.Option>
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
