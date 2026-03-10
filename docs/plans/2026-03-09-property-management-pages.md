# Property Management Pages Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement CRUD pages for Campus, Building, Floor, and Room management with filtering, pagination, and responsive design.

**Architecture:** React 18 + Ant Design 5 + TypeScript. Pages use Zustand for auth state, apiClient for HTTP requests, and follow existing page patterns (Dashboard, Login). Each page includes a table with pagination, search/filter controls, and modal forms for create/edit operations.

**Tech Stack:** React 18, Ant Design 5, TypeScript, Zustand, Axios, React Router v6

---

## Prerequisites

**Files to check:**
- `apps/web/src/services/api.ts` - API client setup
- `apps/web/src/services/index.ts` - Service definitions pattern
- `apps/web/src/store/auth.ts` - Zustand auth store
- `apps/web/src/pages/Dashboard.tsx` - Simple page layout
- `apps/web/src/pages/auth/Login.tsx` - Form with modal pattern
- `apps/web/src/components/Layout.tsx` - Main layout component

---

## Task 1: Add API Types and Services

**Files:**
- Create: `apps/web/src/types/property.ts`
- Modify: `apps/web/src/services/index.ts`

**Step 1: Create property types**

```typescript
// apps/web/src/types/property.ts
export interface Campus {
  id: number
  code: string
  name: string
  address?: string
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

export interface Building {
  id: number
  campusId: number
  code: string
  name: string
  address?: string
  floors: number
  status: 'active' | 'inactive'
  campus?: Campus
  createdAt?: string
  updatedAt?: string
}

export interface Floor {
  id: number
  buildingId: number
  floorNumber: number
  roomCount?: number
  status: 'active' | 'inactive'
  building?: Building
  createdAt?: string
  updatedAt?: string
}

export interface Room {
  id: number
  buildingId: number
  floorId: number
  roomNumber: string
  name?: string
  area?: number
  type: 'office' | 'dormitory' | 'commercial' | 'other'
  status: 'available' | 'occupied' | 'maintenance'
  floor?: Floor
  building?: Building
  createdAt?: string
  updatedAt?: string
}

export interface PaginationResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface PaginationParams {
  page?: number
  limit?: number
  keyword?: string
}
```

**Step 2: Add property services to index.ts**

```typescript
// Add to apps/web/src/services/index.ts after userService

// Campus services
export const campusService = {
  findAll: async (params?: PaginationParams) => {
    const response = await apiClient.get<PaginationResponse<Campus>>('/campus', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Campus>(`/campus/${id}`)
    return response.data
  },

  create: async (data: Omit<Campus, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Campus>('/campus', data)
    return response.data
  },

  update: async (id: number, data: Partial<Campus>) => {
    const response = await apiClient.put<Campus>(`/campus/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/campus/${id}`)
    return response.data
  },
}

// Building services
export const buildingService = {
  findAll: async (params?: PaginationParams & { campusId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Building>>('/buildings', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Building>(`/buildings/${id}`)
    return response.data
  },

  create: async (data: Omit<Building, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Building>('/buildings', data)
    return response.data
  },

  update: async (id: number, data: Partial<Building>) => {
    const response = await apiClient.put<Building>(`/buildings/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/buildings/${id}`)
    return response.data
  },
}

// Floor services
export const floorService = {
  findAll: async (params?: PaginationParams & { buildingId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Floor>>('/floors', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Floor>(`/floors/${id}`)
    return response.data
  },

  create: async (data: Omit<Floor, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Floor>('/floors', data)
    return response.data
  },

  update: async (id: number, data: Partial<Floor>) => {
    const response = await apiClient.put<Floor>(`/floors/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/floors/${id}`)
    return response.data
  },
}

// Room services
export const roomService = {
  findAll: async (params?: PaginationParams & { buildingId?: number; floorId?: number }) => {
    const response = await apiClient.get<PaginationResponse<Room>>('/rooms', { params })
    return response.data
  },

  findOne: async (id: number) => {
    const response = await apiClient.get<Room>(`/rooms/${id}`)
    return response.data
  },

  create: async (data: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post<Room>('/rooms', data)
    return response.data
  },

  update: async (id: number, data: Partial<Room>) => {
    const response = await apiClient.put<Room>(`/rooms/${id}`, data)
    return response.data
  },

  remove: async (id: number) => {
    const response = await apiClient.delete(`/rooms/${id}`)
    return response.data
  },
}
```

**Step 3: Commit**

```bash
git add apps/web/src/types/property.ts apps/web/src/services/index.ts
git commit -m "feat: add property types and API services"
```

---

## Task 2: Implement Campus Management Page

**Files:**
- Modify: `apps/web/src/pages/campus/Campuses.tsx`

**Step 1: Write complete Campus page**

```typescript
import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, Typography } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { campusService, Campus } from '@/services'

const { Title } = Typography

const Campuses: React.FC = () => {
  const [data, setData] = useState<Campus[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<Campus | null>(null)
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await campusService.findAll({
        page,
        limit: pageSize,
        keyword: keyword || undefined,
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
    fetchData()
  }, [page, pageSize, keyword])

  const handleCreate = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: Campus) => {
    setEditingItem(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = (record: Campus) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除校区"${record.name}"吗？`,
      onOk: async () => {
        try {
          await campusService.remove(record.id)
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
        await campusService.update(editingItem.id, values)
        message.success('更新成功')
      } else {
        await campusService.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: '校区编码', dataIndex: 'code', key: 'code', width: 120 },
    { title: '校区名称', dataIndex: 'name', key: 'name', width: 200 },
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
      render: (_: any, record: Campus) => (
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

  return (
    <>
      <Card
        title="校区管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增校区
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索校区名称或编码"
            allowClear
            style={{ width: 300 }}
            onSearch={setKeyword}
            onChange={(e) => setKeyword(e.target.value)}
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
        title={editingItem ? '编辑校区' : '新增校区'}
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
            name="code"
            label="校区编码"
            rules={[{ required: true, message: '请输入校区编码' }]}
          >
            <Input placeholder="请输入校区编码" />
          </Form.Item>
          <Form.Item
            name="name"
            label="校区名称"
            rules={[{ required: true, message: '请输入校区名称' }]}
          >
            <Input placeholder="请输入校区名称" />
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

export default Campuses
```

**Step 2: Commit**

```bash
git add apps/web/src/pages/campus/Campuses.tsx
git commit -m "feat: implement campus management page with CRUD"
```

---

## Task 3: Implement Building Management Page

**Files:**
- Modify: `apps/web/src/pages/building/Buildings.tsx`

**Step 1: Write complete Building page**

```typescript
import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, Cascader } from 'antd'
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
          <Form.Item name="floors" label="楼层数" rules={[{ required: true, message: '请输入楼层数' }]}>
            <Input type="number" placeholder="请输入楼层数" min={1} />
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
```

**Step 2: Commit**

```bash
git add apps/web/src/pages/building/Buildings.tsx
git commit -m "feat: implement building management page with campus filter"
```

---

## Task 4: Implement Floor Management Page

**Files:**
- Create: `apps/web/src/pages/floor/Floors.tsx`

**Step 1: Write complete Floor page**

```typescript
import React, { useEffect, useState } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, message, InputNumber } from 'antd'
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
```

**Step 2: Update App.tsx routing**

```typescript
// Add import
import Floors from './pages/floor/Floors'

// Add route
<Route path="floors" element={<Floors />} />
```

**Step 3: Update Layout.tsx menu**

```typescript
// Add menu item
{ key: '/floors', icon: <ApartmentOutlined />, label: '楼层管理' }
```

**Step 4: Commit**

```bash
git add apps/web/src/pages/floor/Floors.tsx apps/web/src/App.tsx apps/web/src/components/Layout.tsx
git commit -m "feat: implement floor management page with building filter"
```

---

## Task 5: Implement Room Management Page

**Files:**
- Modify: `apps/web/src/pages/room/Rooms.tsx`

**Step 1: Write complete Room page**

```typescript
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
              setFloors([])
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
              onChange={(value) => {
                form.setFieldsValue({ floorId: undefined })
                fetchFloors()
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
```

**Step 2: Commit**

```bash
git add apps/web/src/pages/room/Rooms.tsx
git commit -m "feat: implement room management page with building/floor filters"
```

---

## Task 6: Add Floor Route and Menu Item

**Files:**
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/src/components/Layout.tsx`

**Step 1: Add Floor import and route to App.tsx**

```typescript
// Add import after Buildings
import Floors from './pages/floor/Floors'

// Add route after buildings route
<Route path="floors" element={<Floors />} />
```

**Step 2: Add Floor menu item to Layout.tsx**

```typescript
// Add to menuItems array
{ key: '/floors', icon: <ApartmentOutlined />, label: '楼层管理' },
```

**Step 3: Commit**

```bash
git add apps/web/src/App.tsx apps/web/src/components/Layout.tsx
git commit -m "feat: add floor route and menu item"
```

---

## Task 7: Add Responsive Styles

**Files:**
- Create: `apps/web/src/pages/campus/Campuses.module.css` (optional, for advanced responsive)
- Or use inline styles with Ant Design breakpoints

**Step 1: Update pages with responsive considerations**

The pages already use Ant Design's responsive components:
- `Space` with `wrap` prop for filter controls
- `Table` with `scroll={{ x: ... }}` for horizontal scrolling on mobile
- Percentage-based widths where appropriate

**Step 2: Commit**

```bash
git commit --allow-empty -m "style: ensure responsive design across all property pages"
```

---

## Testing Commands

**Manual testing steps:**
1. Run dev server: `cd apps/web && pnpm dev`
2. Navigate to each page and verify:
   - List loads correctly
   - Create modal works
   - Edit modal pre-fills data
   - Delete confirmation works
   - Filters work (campus for buildings, building for floors, building/floor for rooms)
   - Pagination works
   - Search works (where implemented)

---

## Summary of Files Created/Modified

**Created:**
- `apps/web/src/types/property.ts` - TypeScript interfaces
- `apps/web/src/pages/floor/Floors.tsx` - Floor management page

**Modified:**
- `apps/web/src/services/index.ts` - Added property API services
- `apps/web/src/pages/campus/Campuses.tsx` - Campus CRUD page
- `apps/web/src/pages/building/Buildings.tsx` - Building CRUD page
- `apps/web/src/pages/room/Rooms.tsx` - Room CRUD page
- `apps/web/src/App.tsx` - Added floor route
- `apps/web/src/components/Layout.tsx` - Added floor menu item

---

Plan complete and saved to `docs/plans/2026-03-09-property-management-pages.md`. Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach?**
