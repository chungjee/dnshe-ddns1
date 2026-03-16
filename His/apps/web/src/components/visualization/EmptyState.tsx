import React from 'react';
import { Result, Button } from 'antd';
import { WarningOutlined } from '@ant-design/icons';

interface EmptyStateProps {
  message?: string;
  description?: string;
  onImport?: () => void;
  onConfig?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  message = '暂无可视化数据',
  description = '请先导入楼层平面图或配置校区信息',
  onImport,
  onConfig,
}) => {
  return (
    <Result
      icon={<WarningOutlined style={{ color: '#faad14', fontSize: 48 }} />}
      title={message}
      subTitle={description}
      extra={
        <>
          {onImport && (
            <Button type="primary" key="import" onClick={onImport}>
              导入数据
            </Button>
          )}
          {onConfig && (
            <Button key="config" onClick={onConfig}>
              配置校区
            </Button>
          )}
        </>
      }
      style={{ padding: '60px 20px' }}
    />
  );
};

export default EmptyState;
