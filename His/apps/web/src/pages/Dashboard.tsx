import React, { useState, useEffect } from 'react';
import { Spin, Alert, message } from 'antd';
import { campusService } from '@/services';
import { visualizationService } from '@/services/visualization';
import type { Campus } from '@/types/property';
import EmptyState from '@/components/visualization/EmptyState';
import ImportDialog from '@/components/visualization/ImportDialog';

const Dashboard: React.FC = () => {
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [importVisible, setImportVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        const response = await campusService.findAll({ page: 1, limit: 10 });
        if (response.data && response.data.length > 0) {
          const campus = response.data[0];
          setSelectedCampus(campus);
          
          // 检查是否有可视化数据
          const vizData = await visualizationService.getVisualizationData('campus', campus.id);
          setHasData(!!vizData);
        }
      } catch (err) {
        setError('加载校区数据失败');
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);

  const handleImport = async (data: {
    format: string;
    file: File;
    targetType: string;
    targetId: number;
    options?: any;
  }) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        message.error('未登录，请先登录');
        return false;
      }

      await visualizationService.uploadSvgFile(
        data.file,
        data.targetType,
        data.targetId,
        data.options
      );

      message.success('SVG 文件上传成功！');
      setHasData(true);
      return true;
    } catch (error: any) {
      if (error.response?.status === 401) {
        message.error('认证失败，请重新登录');
      } else {
        message.error(error.response?.data?.message || '上传失败');
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px', minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {loading ? (
        <Spin size="large" tip="加载中..." />
      ) : error ? (
        <Alert message={error} type="error" showIcon />
      ) : hasData ? (
        <div style={{ textAlign: 'center' }}>
          <h2>✅ 可视化数据已加载</h2>
          <p>校区：{selectedCampus?.name}</p>
          <p>请切换到房源可视化页面查看</p>
        </div>
      ) : (
        <EmptyState
          message="暂无可视化数据"
          description="请先导入楼层平面图或配置校区信息"
          onImport={() => setImportVisible(true)}
        />
      )}

      <ImportDialog
        open={importVisible}
        onClose={() => setImportVisible(false)}
        format={'svg'}
        onImport={async (data) => {
          if (!data.targetId) {
            message.error('请选择要绑定的 ID');
            return;
          }
          const success = await handleImport({ ...data, targetId: data.targetId });
          if (success) {
            setImportVisible(false);
          }
        }}
      />
    </div>
  );
};

export default Dashboard;
