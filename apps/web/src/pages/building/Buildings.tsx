import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { buildingService, campusService, Building, Campus } from '@/services'

const Buildings: React.FC = () => {
  const [data, setData] = useState<Building[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [campusId, setCampusId] = useState<number | undefined>(undefined)
  const [campuses, setCampuses] = useState<Campus[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<Building | null>(null)
  const [form] = Form.useForm()

  const fetchCampuses = async () => {
    try {
      const response = await campusService.findAll({ limit: 100 })
      setCampuses(response.data)
    } catch (error: any) {
      message.error('加载校区列表失败')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await buildingService.findAll({
        page,
        limit: pageSize,
        keyword: keyword || undefined,
        campusId,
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
    fetchCampuses()
  }, [])

  useEffect(() => {
    fetchData()
  }, [page, pageSize, keyword, campusId])

  const handleCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: Building) => {
    setEditingItem(record)
    form.setFieldsValue({
      ...record,
      campusId: record.campusId,
    })
    setModalVisible(true)
  }

  const handleDelete = (record: Building) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除楼栋"${record.name}"吗？`,
      onOk: async () => {
        try {
          await buildingService.remove(record.id)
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
        await buildingService.update(editingItem.id, values)
        message.success('更新成功')
      } else {
        await buildingService.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: '楼栋编码', dataIndex: 'code', key: 'code', width: 120 },
    { title: '楼栋名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '所属校区', dataIndex: ['campus', 'name'], key: 'campus', width: 150 },
    { title: '楼层数', dataIndex: 'floors', key: 'floors', width: 80 },
    { title: '地址', dataIndex: 'address', key: 'address', ellipsis: true },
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
      render: (_: any, record: Building) => (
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

  const campusOptions = campuses.map((c) => ({
    value: c.id,
    label: c.name,
  }))

  return (
    <>
      <Card
        title="楼栋管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增楼栋
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }} wrap>
          <Input.Search
            placeholder="搜索楼栋名称或编码"
            allowClear
            style={{ width: 300 }}
            onSearch={setKeyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            placeholder="选择校区"
            allowClear
            style={{ width: 200 }}
            value={campusId}
            onChange={setCampusId}
            options={campusOptions}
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
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title={editingItem ? '编辑楼栋' : '新增楼栋'}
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
            name="campusId"
            label="所属校区"
            rules={[{ required: true, message: '请选择校区' }]}
          >
            <Select placeholder="请选择校区" options={campusOptions} />
          </Form.Item>
          <Form.Item
            name="code"
            label="楼栋编码"
            rules={[{ required: true, message: '请输入楼栋编码' }]}
          >
            <Input placeholder="请输入楼栋编码" />
          </Form.Item>
          <Form.Item
            name="name"
            label="楼栋名称"
            rules={[{ required: true, message: '请输入楼栋名称' }]}
          >
            <Input placeholder="请输入楼栋名称" />
          </Form.Item>
          <Form.Item
            name="floors"
            label="楼层数"
            rules={[{ required: true, message: '请输入楼层数' }]}
          >
            <InputNumber placeholder="请输入楼层数" min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="address" label="地址">
            <Input.TextArea placeholder="请输入地址" rows={3} />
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

export default Buildings
