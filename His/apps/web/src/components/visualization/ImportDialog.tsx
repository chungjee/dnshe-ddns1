import React, { useState } from 'react';
import { Modal, Upload, message, Progress, Select, Form, Input, InputNumber } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { importFormats, type ImportFormat } from '@/config/maps';

interface ImportDialogProps {
  open: boolean;
  format?: ImportFormat;
  roomId?: number;
  onClose: () => void;
  onImport: (data: {
    format: ImportFormat;
    file: File;
    roomId?: number;
    options?: any;
  }) => Promise<void>;
}

const { Dragger } = Upload;
const { Option } = Select;

const ImportDialog: React.FC<ImportDialogProps> = ({
  open,
  format: presetFormat,
  roomId,
  onClose,
  onImport,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<ImportFormat>(presetFormat || 'svg');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [form] = Form.useForm();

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

      // 开始上传
      handleImport(file);
      return false; // 阻止自动上传
    },
  };

  const handleImport = async (file: File) => {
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
        roomId: roomId || values?.roomId,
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

  return (
    <Modal
      title="导入地图数据"
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
    >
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

        {/* 房间 ID（可选） */}
        <Form.Item
          name="roomId"
          label="关联房间 ID（可选）"
        >
          <InputNumber
            placeholder="请输入房间 ID"
            style={{ width: '100%' }}
            min={1}
          />
        </Form.Item>

        {/* 比例尺（对于 DXF/SVG） */}
        {(selectedFormat === 'dxf' || selectedFormat === 'svg') && (
          <Form.Item
            name="scale"
            label="比例尺"
            initialValue={1}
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
