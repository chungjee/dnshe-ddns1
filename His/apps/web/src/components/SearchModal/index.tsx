import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, Input, List, Spin, message, Tag } from 'antd';
import { SearchOutlined, HomeOutlined, ApartmentOutlined, ToolOutlined } from '@ant-design/icons';
import axios from 'axios';

interface SearchResult {
  rooms: any[];
  assets: any[];
  total: number;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [query, setQuery] = useState('');

  const handleSearch = async (value: string) => {
    if (!value.trim()) {
      setResults(null);
      return;
    }

    try {
      setSearching(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/v1/search', {
        headers: { Authorization: `Bearer ${token}` },
        params: { q: value },
      });
      setResults(response.data);
    } catch (error: any) {
      message.error('搜索失败');
    } finally {
      setSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'room':
        return <HomeOutlined style={{ color: '#1890ff' }} />;
      case 'asset':
        return <ToolOutlined style={{ color: '#52c41a' }} />;
      default:
        return <ApartmentOutlined />;
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SearchOutlined />
          <span>搜索</span>
        </div>
      }
      destroyOnClose
    >
      <Input
        placeholder="搜索房间号、房间名称、资产编码、资产名称..."
        size="large"
        prefix={<SearchOutlined />}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onPressEnter={(e) => handleSearch((e.target as HTMLInputElement).value)}
        onKeyDown={handleKeyDown}
        autoFocus
        style={{ marginBottom: 16 }}
      />

      {searching && <Spin tip="搜索中..." />}

      {results && !searching && (
        <div style={{ maxHeight: 400, overflow: 'auto' }}>
          {results.rooms && results.rooms.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h4 style={{ marginBottom: 8 }}>房间</h4>
              <List
                dataSource={results.rooms}
                renderItem={(item: any) => (
                  <List.Item
                    style={{ cursor: 'pointer', padding: '8px 0' }}
                    onClick={() => {
                      navigate(`/rooms`);
                      onClose();
                    }}
                  >
                    <List.Item.Meta
                      avatar={renderIcon('room')}
                      title={
                        <span>
                          {item.roomNumber} {item.roomName && `- ${item.roomName}`}
                        </span>
                      }
                      description={
                        <span>
                          <Tag>{item.campus || '-'}</Tag>
                          <Tag>{item.building || '-'}</Tag>
                          <Tag color={item.status === 'occupied' ? 'green' : 'default'}>
                            {item.status === 'occupied' ? '已占用' : '空闲'}
                          </Tag>
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            </div>
          )}

          {results.assets && results.assets.length > 0 && (
            <div>
              <h4 style={{ marginBottom: 8 }}>资产</h4>
              <List
                dataSource={results.assets}
                renderItem={(item: any) => (
                  <List.Item
                    style={{ cursor: 'pointer', padding: '8px 0' }}
                    onClick={() => {
                      navigate(`/assets`);
                      onClose();
                    }}
                  >
                    <List.Item.Meta
                      avatar={renderIcon('asset')}
                      title={
                        <span>
                          {item.assetCode} - {item.assetName}
                        </span>
                      }
                      description={
                        <span>
                          <Tag>{item.category}</Tag>
                          <Tag>{item.room || '-'}</Tag>
                          <Tag color={item.status === 'normal' ? 'green' : 'default'}>
                            {item.status}
                          </Tag>
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            </div>
          )}

          {(!results.rooms || results.rooms.length === 0) &&
            (!results.assets || results.assets.length === 0) && (
              <div style={{ textAlign: 'center', padding: 32, color: '#999' }}>
                暂无搜索结果
              </div>
            )}
        </div>
      )}
    </Modal>
  );
};

export default SearchModal;
