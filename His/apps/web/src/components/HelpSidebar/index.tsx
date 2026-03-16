import React, { useState, useMemo } from 'react';
import {
  Drawer,
  Input,
  Collapse,
  List,
  Typography,
  Tag,
} from 'antd';
import {
  BookOutlined,
  QuestionCircleOutlined,
  FileTextOutlined,
  PhoneOutlined,
  CloseOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  QUICK_START_CONTENT,
  FAQ_CONTENT,
  USAGE_GUIDE_CONTENT,
  CONTACT_CONTENT,
  SEARCH_INDEX,
} from './content';

const { Search } = Input;
const { Panel } = Collapse;
const { Title, Text, Paragraph } = Typography;

interface HelpSidebarProps {
  open: boolean;
  onClose: () => void;
}

const HelpSidebar: React.FC<HelpSidebarProps> = ({ open, onClose }) => {
  const [searchText, setSearchText] = useState('');

  // 搜索结果
  const searchResults = useMemo(() => {
    if (!searchText.trim()) return null;
    
    const lowerSearchText = searchText.toLowerCase();
    return SEARCH_INDEX.filter(item =>
      item.content.toLowerCase().includes(lowerSearchText) ||
      item.title.toLowerCase().includes(lowerSearchText)
    );
  }, [searchText]);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'quickstart':
        return { text: '快速入门', color: 'blue' };
      case 'faq':
        return { text: '常见问题', color: 'green' };
      case 'guide':
        return { text: '使用说明', color: 'orange' };
      default:
        return { text: type, color: 'default' };
    }
  };

  return (
    <Drawer
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOutlined />
          <span>帮助中心</span>
        </div>
      }
      placement="right"
      width={400}
      open={open}
      onClose={onClose}
      closeIcon={<CloseOutlined />}
      styles={{
        body: { padding: 0 },
      }}
      maskClosable={true}
    >
      {/* 搜索框 */}
      <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
        <Search
          placeholder="搜索帮助内容..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
          size="large"
          prefix={<SearchOutlined />}
        />
      </div>

      {/* 内容区域 */}
      <div style={{ padding: '16px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        {searchResults && searchResults.length > 0 ? (
          // 显示搜索结果
          <List
            dataSource={searchResults}
            renderItem={(item) => {
              const typeInfo = getTypeLabel(item.type);
              return (
                <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <List.Item.Meta
                    title={
                      <div style={{ marginBottom: 8 }}>
                        <Tag color={typeInfo.color}>{typeInfo.text}</Tag>
                      </div>
                    }
                    description={
                      <div>
                        <Text strong style={{ display: 'block', marginBottom: 4 }}>
                          {item.title}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          {item.content.slice(0, 100)}{item.content.length > 100 ? '...' : ''}
                        </Text>
                      </div>
                    }
                  />
                </List.Item>
              );
            }}
          />
        ) : searchText.trim() ? (
          // 搜索无结果
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
            <SearchOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>未找到相关结果</div>
            <div style={{ fontSize: 13, marginTop: 8 }}>请尝试其他关键词</div>
          </div>
        ) : (
          // 显示默认内容
          <Collapse accordion defaultActiveKey={['quickstart']}>
            {/* 快速入门 */}
            <Panel
              header={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BookOutlined />
                  <span>📖 快速入门</span>
                </div>
              }
              key="quickstart"
            >
              {QUICK_START_CONTENT.map(item => (
                <div key={item.id} style={{ marginBottom: 20 }}>
                  <Text strong style={{ fontSize: 15 }}>{item.title}</Text>
                  <ol style={{ marginTop: 8, paddingLeft: 20, lineHeight: 1.8 }}>
                    {item.steps.map((step, index) => (
                      <li key={index} style={{ marginBottom: 4, color: '#666' }}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </Panel>

            {/* 常见问题 */}
            <Panel
              header={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <QuestionCircleOutlined />
                  <span>❓ 常见问题</span>
                </div>
              }
              key="faq"
            >
              {FAQ_CONTENT.map(item => (
                <div key={item.id} style={{ marginBottom: 20 }}>
                  <Text strong style={{ color: '#1890ff', fontSize: 14, display: 'block', marginBottom: 6 }}>
                    {item.question}
                  </Text>
                  <Paragraph style={{ margin: 0, color: '#666', fontSize: 14, lineHeight: 1.6 }}>
                    {item.answer}
                  </Paragraph>
                </div>
              ))}
            </Panel>

            {/* 使用说明 */}
            <Panel
              header={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileTextOutlined />
                  <span>📝 使用说明</span>
                </div>
              }
              key="guide"
            >
              {USAGE_GUIDE_CONTENT.map(item => (
                <div key={item.module} style={{ marginBottom: 20 }}>
                  <Text strong style={{ fontSize: 15 }}>{item.module}</Text>
                  <Paragraph style={{ margin: '8px 0', color: '#666', fontSize: 14 }}>
                    {item.description}
                  </Paragraph>
                  <ul style={{ paddingLeft: 20, lineHeight: 1.8 }}>
                    {item.features.map((feature, index) => (
                      <li key={index} style={{ color: '#666' }}>{feature}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </Panel>

            {/* 联系我们 */}
            <Panel
              header={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PhoneOutlined />
                  <span>📞 联系我们</span>
                </div>
              }
              key="contact"
            >
              <div style={{ marginBottom: 20 }}>
                <Title level={5} style={{ marginBottom: 12 }}>🛠️ 技术支持</Title>
                <div style={{ lineHeight: 2, fontSize: 14 }}>
                  <div>📧 邮箱：<Text code>{CONTACT_CONTENT.technicalSupport.email}</Text></div>
                  <div>📱 电话：<Text code>{CONTACT_CONTENT.technicalSupport.phone}</Text></div>
                  <div>🕐 时间：<Text type="secondary">{CONTACT_CONTENT.technicalSupport.hours}</Text></div>
                  <div>⏱️ 响应：<Text type="success">{CONTACT_CONTENT.technicalSupport.responseTime}</Text></div>
                </div>
              </div>
              <div>
                <Title level={5} style={{ marginBottom: 12 }}>🏠 住房办公室</Title>
                <div style={{ lineHeight: 2, fontSize: 14 }}>
                  <div>📧 邮箱：<Text code>{CONTACT_CONTENT.housingOffice.email}</Text></div>
                  <div>📱 电话：<Text code>{CONTACT_CONTENT.housingOffice.phone}</Text></div>
                  <div>🕐 时间：<Text type="secondary">{CONTACT_CONTENT.housingOffice.hours}</Text></div>
                  <div>📍 地址：<Text type="secondary">{CONTACT_CONTENT.housingOffice.location}</Text></div>
                </div>
              </div>
            </Panel>
          </Collapse>
        )}
      </div>
    </Drawer>
  );
};

export default HelpSidebar;
