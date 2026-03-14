import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, InputNumber, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { staffHousingService, roomService, userService } from '@/services'
import type { StaffHousing, Room, User } from '@/services'
import dayjs from 'dayjs'

const StaffHousing: React.FC = () => {
  const [data, setData] = useState<StaffHousing[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [roomId, setRoomId] = useState<number | undefined>(undefined)
  const [employeeId, setEmployeeId] = useState<number | undefined>(undefined)
  const [rooms, setRooms] = useState<Room[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<StaffHousing | null>(null)
  const [form] = Form.useForm()

  const fetchRooms = async () => {
    try {
      const response = await roomService.findAll({ limit: 100 })
      // Filter rooms that are for staff housing (type should be 'staff_housing' but current type field uses different values)
      // For now, we'll assume all rooms can be used or filter by usage type if available
      setRooms(response.data)
    } catch (error: any) {
      message.error('加载房间列表失败')
    }
  }

  const fetchEmployees = async () => {
    try {
      const response = await userService.findAll({ userType: 'faculty', limit: 100 })
      setEmployees(response.data)
    } catch (error: any) {
      message.error('加载教职工列表失败')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await staffHousingService.findAll({
        page,
        limit: pageSize,
        keyword: keyword || undefined,
        roomId,
        employeeId,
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
    fetchRooms()
    fetchEmployees()
  }, [])

  useEffect(() => {
    fetchData()
  }, [page, pageSize, keyword, roomId, employeeId])

  const handleCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: StaffHousing) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      roomId: record.roomId,
      employeeId: record.employeeId,
      startDate: dayjs(record.startDate),
      endDate: dayjs(record.endDate),
    })
    setModalVisible(true)
  }

  const handleDelete = (record: StaffHousing) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除教职工住房"${record.employee?.realName || record.employeeId}-${record.room?.roomNumber || record.roomId}"吗？`,
      onOk: async () => {
        try {
          await staffHousingService.remove(record.id)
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
      const submitData = {
        ...values,
        startDate: values.startDate.format('YYYY-MM-DD'),
        endDate: values.endDate.format('YYYY-MM-DD'),
      }
      
      if (editingItem) {
        await staffHousingService.update(editingItem.id, submitData)
        message.success('更新成功')
      } else {
        await staffHousingService.create(submitData)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: '教职工', dataIndex: ['employee', 'realName'], key: 'employee', width: 120 },
    { title: '工号', dataIndex: ['employee', 'username'], key: 'employeeUsername', width: 100 },
    { title: '房间号', dataIndex: ['room', 'roomNumber'], key: 'room', width: 120 },
    { title: '房间名称', dataIndex: ['room', 'name'], key: 'roomName', width: 150 },
    { 
      title: '住房类型', 
      dataIndex: 'housingType', 
      key: 'housingType', 
      width: 100,
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          transit: '周转房',
          welfare: '福利房',
        }
        return typeMap[type] || type
      }
    },
    { title: '租金标准', dataIndex: 'rentStandard', key: 'rentStandard', width: 100 },
    { title: '开始日期', dataIndex: 'startDate', key: 'startDate', width: 120 },
    { title: '结束日期', dataIndex: 'endDate', key: 'endDate', width: 120 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          active: { color: '#52c41a', text: '生效中' },
          expired: { color: '#d9d9d9', text: '已过期' },
          terminated: { color: '#ff4d4f', text: '已终止' },
        }
        const s = statusMap[status] || { color: '#d9d9d9', text: status }
        return <span style={{ color: s.color }}>{s.text}</span>
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: StaffHousing) => (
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

  const roomOptions = rooms.map((r) => ({
    value: r.id,
    label: `${r.roomNumber} - ${r.roomName || ''}`,
  }))

  const employeeOptions = employees.map((e) => ({
    value: e.id,
    label: `${e.realName} (${e.username})`,
  }))

  return (
    <>
      <Card
        title="教职工住房管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增分配
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Input.Search
            placeholder="搜索教职工姓名或房间号"
            allowClear
            style={{ width: 250 }}
            onSearch={setKeyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            placeholder="选择房间"
            allowClear
            style={{ width: 200 }}
            value={roomId}
            onChange={setRoomId}
            options={roomOptions}
          />
          <Select
            placeholder="选择教职工"
            allowClear
            style={{ width: 200 }}
            value={employeeId}
            onChange={setEmployeeId}
            options={employeeOptions}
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
        title={editingItem ? '编辑住房分配' : '新增住房分配'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'active', housingType: 'transit' }}
        >
          <Form.Item
            name="employeeId"
            label="教职工"
            rules={[{ required: true, message: '请选择教职工' }]}
          >
            <Select
              placeholder="请选择教职工"
              options={employeeOptions}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="roomId"
            label="分配房间"
            rules={[{ required: true, message: '请选择房间' }]}
          >
            <Select
              placeholder="请选择房间"
              options={roomOptions}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="housingType"
            label="住房类型"
            rules={[{ required: true, message: '请选择住房类型' }]}
          >
            <Select>
              <Select.Option value="transit">周转房</Select.Option>
              <Select.Option value="welfare">福利房</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="rentStandard" label="租金标准 (元/月)">
            <InputNumber placeholder="请输入租金标准" min={0} step={10} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="startDate"
            label="开始日期"
            rules={[{ required: true, message: '请选择开始日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="endDate"
            label="结束日期"
            rules={[{ required: true, message: '请选择结束日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="active">生效中</Select.Option>
              <Select.Option value="expired">已过期</Select.Option>
              <Select.Option value="terminated">已终止</Select.Option>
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

export default StaffHousing