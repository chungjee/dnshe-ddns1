import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { applicationService, roomService, userService } from '@/services'
import type { Application, Room, User } from '@/services'
import dayjs from 'dayjs'

const Applications: React.FC = () => {
  const [data, setData] = useState<Application[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [rooms, setRooms] = useState<Room[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<Application | null>(null)
  const [form] = Form.useForm()

  const fetchRooms = async () => {
    try {
      const response = await roomService.findAll({ limit: 100 })
      setRooms(response.data)
    } catch (error: any) {
      message.error('加载房间列表失败')
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await userService.findAll({ limit: 100 })
      setUsers(response.data)
    } catch (error: any) {
      message.error('加载用户列表失败')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await applicationService.findAll({
        page,
        limit: pageSize,
        keyword: keyword || undefined,
        status,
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
    fetchUsers()
  }, [])

  useEffect(() => {
    fetchData()
  }, [page, pageSize, keyword, status])

  const handleCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: Application) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      applicantId: record.applicantId,
      appliedRoomId: record.appliedRoomId,
      appliedAt: dayjs(record.appliedAt),
    })
    setModalVisible(true)
  }

  const handleDelete = (record: Application) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除申请"${record.applicant?.realName || record.applicantId}"吗？`,
      onOk: async () => {
        try {
          await applicationService.remove(record.id)
          message.success('删除成功')
          fetchData()
        } catch (error: any) {
          message.error(error.response?.data?.message || '删除失败')
        }
      },
    })
  }

  const handleApprove = (record: Application) => {
    Modal.confirm({
      title: '确认批准',
      content: `确定要批准"${record.applicant?.realName || record.applicantId}"的申请吗？`,
      onOk: async () => {
        try {
          await applicationService.update(record.id, { status: 'approved' })
          message.success('批准成功')
          fetchData()
        } catch (error: any) {
          message.error(error.response?.data?.message || '操作失败')
        }
      },
    })
  }

  const handleReject = (record: Application) => {
    Modal.confirm({
      title: '确认拒绝',
      content: `确定要拒绝"${record.applicant?.realName || record.applicantId}"的申请吗？`,
      onOk: async () => {
        try {
          await applicationService.update(record.id, { status: 'rejected' })
          message.success('拒绝成功')
          fetchData()
        } catch (error: any) {
          message.error(error.response?.data?.message || '操作失败')
        }
      },
    })
  }

  const handleSubmit = async (values: any) => {
    try {
      const submitData = {
        ...values,
        appliedAt: values.appliedAt.format('YYYY-MM-DD'),
      }
      
      if (editingItem) {
        await applicationService.update(editingItem.id, submitData)
        message.success('更新成功')
      } else {
        await applicationService.create(submitData)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: '申请人', dataIndex: ['applicant', 'realName'], key: 'applicant', width: 120 },
    { title: '用户类型', dataIndex: 'applicantType', key: 'applicantType', width: 100 },
    { title: '申请房间', dataIndex: ['appliedRoom', 'roomNumber'], key: 'appliedRoom', width: 120 },
    { title: '申请理由', dataIndex: 'reason', key: 'reason', width: 200 },
    { title: '申请时间', dataIndex: 'appliedAt', key: 'appliedAt', width: 120 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          pending: { color: '#faad14', text: '待审批' },
          approved: { color: '#52c41a', text: '已批准' },
          rejected: { color: '#ff4d4f', text: '已拒绝' },
        }
        const s = statusMap[status] || { color: '#d9d9d9', text: status }
        return <span style={{ color: s.color }}>{s.text}</span>
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 240,
      render: (_: any, record: Application) => (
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
          {record.status === 'pending' && (
            <>
              <Button
                size="small"
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => handleApprove(record)}
              >
                批准
              </Button>
              <Button
                size="small"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleReject(record)}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  const roomOptions = rooms.map((r) => ({
    value: r.id,
    label: `${r.roomNumber} - ${r.roomName || ''}`,
  }))

  const userOptions = users.map((u) => ({
    value: u.id,
    label: `${u.realName} (${u.username})`,
  }))

  return (
    <>
      <Card
        title="申请管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增申请
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Input.Search
            placeholder="搜索申请人姓名或房间号"
            allowClear
            style={{ width: 250 }}
            onSearch={setKeyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            placeholder="选择状态"
            allowClear
            style={{ width: 150 }}
            value={status}
            onChange={setStatus}
            options={[
              { value: 'pending', label: '待审批' },
              { value: 'approved', label: '已批准' },
              { value: 'rejected', label: '已拒绝' },
            ]}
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
        title={editingItem ? '编辑申请' : '新增申请'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'pending', applicantType: 'faculty' }}
        >
          <Form.Item
            name="applicantId"
            label="申请人"
            rules={[{ required: true, message: '请选择申请人' }]}
          >
            <Select
              placeholder="请选择申请人"
              options={userOptions}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="applicantType"
            label="申请人类型"
            rules={[{ required: true, message: '请选择申请人类型' }]}
          >
            <Select>
              <Select.Option value="faculty">教职工</Select.Option>
              <Select.Option value="student">学生</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="appliedRoomId"
            label="申请房间"
            rules={[{ required: true, message: '请选择申请房间' }]}
          >
            <Select
              placeholder="请选择申请房间"
              options={roomOptions}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="reason"
            label="申请理由"
            rules={[{ required: true, message: '请输入申请理由' }]}
          >
            <Input.TextArea placeholder="请输入申请理由" rows={3} />
          </Form.Item>
          <Form.Item
            name="appliedAt"
            label="申请日期"
            rules={[{ required: true, message: '请选择申请日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="pending">待审批</Select.Option>
              <Select.Option value="approved">已批准</Select.Option>
              <Select.Option value="rejected">已拒绝</Select.Option>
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

export default Applications