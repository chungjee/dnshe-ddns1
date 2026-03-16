import React, { useState, useEffect } from 'react';
import { Modal, Upload, message, Progress, Select, Form, Input, InputNumber, Alert, Button } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { useStore } from '@/store/auth';
import { ROLES } from '@/config/navigation';
import { importFormats, type ImportFormat } from '@/config/maps';

interface ImportDialogProps {
  open: boolean;
  format?: ImportFormat;
  onClose: () => void;
  onImport: (data: {
    format: ImportFormat;
    file: File;
    targetType: 'campus' | 'building' | 'floor' | 'room';
    targetId?: number;
    options?: any;
  }) => Promise<void>;
}

// 数据类型选项
const TARGET_TYPE_OPTIONS = [
  { value: 'campus', label: '校区' },
  { value: 'building', label: '楼栋' },
  { value: 'floor', label: '楼层' },
  { value: 'room', label: '房间' },
];

const { Dragger } = Upload;
const { Option } = Select;

const ImportDialog: React.FC<ImportDialogProps> = ({
  open,
  format: presetFormat,
  onClose,
  onImport,
}) => {
  const { user } = useStore();
  const [selectedFormat, setSelectedFormat] = useState<ImportFormat>(presetFormat || 'svg');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [form] = Form.useForm();
  const [targetType, setTargetType] = useState<'campus' | 'building' | 'floor' | 'room'>('campus');

  // 检查用户权限
  const hasPermission = user && (user.userType === ROLES.ADMIN || user.userType === ROLES.EDITOR);

  useEffect(() => {
    if (open && !hasPermission) {
      message.error('抱歉，只有编辑和管理员权限才能导入数据');
      onClose();
    }
  }, [open, hasPermission, onClose]);

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: importFormats.find(f => f.value === selectedFormat)?.accept,
    beforeUpload: (file) => {
      // 验证文件格式
      const validFormat = importFormats.find(f => f.value === selectedFormat);
      if (!validFormat) {
        message.error('请选择导入格式');
        return false;
      }

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const validExtensions = validFormat.accept.split(',').map(e => e.trim().replace('.', ''));
      
      if (!fileExtension || !validExtensions.includes(fileExtension)) {
        message.error(`请上传${validFormat.label}格式的文件`);
        return false;
      }

      // 开始导入
      handleImport(file);
      return false; // 阻止自动上传
    },
  };

  const handleImport = async (file: File) => {
    if (!hasPermission) {
      message.error('没有导入权限');
      return;
    }

    try {
      setUploading(true);
      setProgress(0);

      // 模拟进度
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const values = await form.validateFields().catch(() => null);

      await onImport({
        format: selectedFormat,
        file,
        targetType,
        targetId: values?.targetId,
        options: values,
      });

      setProgress(100);
      message.success('导入成功！');
      
      setTimeout(() => {
        setUploading(false);
        onClose();
        form.resetFields();
      }, 500);
    } catch (error: any) {
      console.error('Import error:', error);
      message.error(error.message || '导入失败');
      setUploading(false);
    }
  };

  // 如果没有权限，不渲染对话框
  if (!hasPermission) {
    return null;
  }

  // 是否显示目标 ID 选择
  const showTargetId = selectedFormat === 'svg';

  return (
    <Modal
      title="导入地图数据"
      open={open}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Alert
        message="导入权限说明"
        description="只有编辑和管理员权限的用户才能导入数据。导入的 SVG 数据将绑定到选定的目标（校区/楼栋/楼层/房间）。"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Form form={form} layout="vertical">
        {/* 格式选择 */}
        {!presetFormat && (
          <Form.Item
            label="选择导入格式"
            required
          >
            <Select
              value={selectedFormat}
              onChange={setSelectedFormat}
              placeholder="请选择文件格式"
            >
              {importFormats.map(f => (
                <Option key={f.value} value={f.value}>
                  {f.label} ({f.accept})
                </Option>
              ))}
            </Select>
          </Form.Item>
        )}

        {/* 绑定类型选择（仅 SVG） */}
        {showTargetId && (
          <>
            <Form.Item
              label="绑定类型"
              required
              tooltip="选择要绑定的目标类型"
            >
              <Select
                value={targetType}
                onChange={(value) => {
                  setTargetType(value);
                  form.setFieldsValue({ targetId: undefined });
                }}
                placeholder="请选择绑定类型"
              >
                {TARGET_TYPE_OPTIONS.map(option => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="targetId"
              label={`绑定${TARGET_TYPE_OPTIONS.find(t => t.value === targetType)?.label} ID`}
              required
              tooltip={`请输入要绑定的${TARGET_TYPE_OPTIONS.find(t => t.value === targetType)?.label}ID`}
              rules={[
                {
                  required: true,
                  message: `请输入${TARGET_TYPE_OPTIONS.find(t => t.value === targetType)?.label}ID`,
                },
              ]}
            >
              <InputNumber
                placeholder={`请输入${TARGET_TYPE_OPTIONS.find(t => t.value === targetType)?.label}ID`}
                style={{ width: '100%' }}
                min={1}
              />
            </Form.Item>

            {/* 常用 ID 列表（根据类型显示） */}
            <Form.Item
              label={`常用${TARGET_TYPE_OPTIONS.find(t => t.value === targetType)?.label}ID`}
              tooltip="点击快速选择 ID"
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {targetType === 'campus' && (
                  <>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 1 })}>校区 ID: 1</Button>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 2 })}>校区 ID: 2</Button>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 3 })}>校区 ID: 3</Button>
                  </>
                )}
                {targetType === 'building' && (
                  <>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 1 })}>楼栋 ID: 1</Button>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 2 })}>楼栋 ID: 2</Button>
                  </>
                )}
                {targetType === 'floor' && (
                  <>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 1 })}>楼层 ID: 1</Button>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 2 })}>楼层 ID: 2</Button>
                  </>
                )}
                {targetType === 'room' && (
                  <>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 101 })}>房间 ID: 101</Button>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 102 })}>房间 ID: 102</Button>
                    <Button size="small" onClick={() => form.setFieldsValue({ targetId: 201 })}>房间 ID: 201</Button>
                  </>
                )}
              </div>
            </Form.Item>
          </>
        )}

        {/* 比例尺（对于 DXF/SVG） */}
        {(selectedFormat === 'dxf' || selectedFormat === 'svg') && (
          <Form.Item
            name="scale"
            label="比例尺"
            initialValue={1}
            tooltip="1 = 1:1, 0.5 = 1:2, 2 = 2:1"
          >
            <InputNumber
              placeholder="1 = 1:1"
              style={{ width: '100%' }}
              min={0.01}
              step={0.1}
            />
          </Form.Item>
        )}

        {/* 坐标偏移 */}
        <Form.Item
          label="坐标偏移（可选）"
          tooltip="用于调整导入数据的坐标位置"
        >
          <Input.Group compact>
            <InputNumber
              name="offsetX"
              placeholder="X 偏移"
              style={{ width: '50%' }}
            />
            <InputNumber
              name="offsetY"
              placeholder="Y 偏移"
              style={{ width: '50%' }}
            />
          </Input.Group>
        </Form.Item>

        {/* 文件上传 */}
        <Form.Item
          label="上传文件"
          required
        >
          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">
              点击或拖拽文件到此区域上传
            </p>
            <p className="ant-upload-hint">
              支持{importFormats.find(f => f.value === selectedFormat)?.label}格式
              {uploading && (
                <div style={{ marginTop: 16 }}>
                  <Progress percent={progress} />
                </div>
              )}
            </p>
          </Dragger>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ImportDialog;
