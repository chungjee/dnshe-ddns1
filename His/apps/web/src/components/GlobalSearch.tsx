import React, { useState } from 'react';
import { Input, Select, Tabs, message, Spin, Card, Table, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { TabPane } = Tabs;

interface SearchResult {
  rooms: any[];
  assets: any[];
  total: number;
}

const GlobalSearch: React.FC = () => {
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [searchType, setSearchType] = useState<'all' | 'room' | 'asset'>('all');

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    try {
      setSearching(true);
      const token = localStorage.getItem('token');
      const params: any = { q: query };
      if (searchType !== 'all') params.type = searchType;

      const response = await axios.get('/api/v1/search', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setResults(response.data);
    } catch (error: any) {
      message.error('搜索失败');
    } finally {
      setSearching(false);
    }
  };

  const roomColumns = [
    { title: '房间号', dataIndex: 'roomNumber', key: 'roomNumber', width: 120 },
    { title: '房间名称', dataIndex: 'roomName', key: 'roomName' },
    { title: '楼栋', key: 'building', width: 120, render: (_: any, r: any) => r.building || '-' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: string) => <Tag color={s === 'occupied' ? 'green' : 'default'}>{s === 'occupied' ? '已占用' : '空闲'}</Tag>,
    },
    { title: '使用人', key: 'currentOccupant', width: 100, render: (_: any, r: any) => r.currentOccupant || '-' },
  ];

  const assetColumns = [
    { title: '资产编码', dataIndex: 'assetCode', key: 'assetCode', width: 150 },
    { title: '资产名称', dataIndex: 'assetName', key: 'assetName' },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
    { title: '房间', key: 'room', width: 100, render: (_: any, a: any) => a.room || '-' },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="综合搜索">
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="搜索房间号、房间名称、资产编码、资产名称..."
            prefix={<SearchOutlined />}
            size="large"
            onPressEnter={(e: any) => handleSearch(e.target.value)}
            style={{ maxWidth: 600 }}
            addonBefore={
              <Select value={searchType} onChange={setSearchType} style={{ width: 120 }}>
                <Option value="all">全部</Option>
                <Option value="room">房间</Option>
                <Option value="asset">资产</Option>
              </Select>
            }
          />
        </div>

        {searching && <Spin tip="搜索中..." />}

        {results && !searching && (
          <Tabs defaultActiveKey="rooms">
            <TabPane tab={`房间 (${results.rooms?.length || 0})`} key="rooms">
              <Table
                columns={roomColumns}
                dataSource={results.rooms}
                rowKey="id"
                pagination={false}
                size="small"
                locale={{ emptyText: '无匹配结果' }}
              />
            </TabPane>
            <TabPane tab={`资产 (${results.assets?.length || 0})`} key="assets">
              <Table
                columns={assetColumns}
                dataSource={results.assets}
                rowKey="id"
                pagination={false}
                size="small"
                locale={{ emptyText: '无匹配结果' }}
              />
            </TabPane>
          </Tabs>
        )}
      </Card>
    </div>
  );
};

export default GlobalSearch;
