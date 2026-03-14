import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class FabricErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // 更新state使下一次渲染显示降级UI
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Fabric.js Error:', error, errorInfo);
    this.setState({
      hasError: true,
      error,
      errorInfo
    });
    
    // 可以在这里上报错误到监控系统
    // logErrorToService(error, errorInfo);
  }

  public handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '20px',
          border: '1px solid #ff4d4f',
          borderRadius: '4px',
          backgroundColor: '#fff2f0'
        }}>
          <h3 style={{ color: '#ff4d4f' }}>可视化组件加载失败</h3>
          <p>发生错误：{this.state.error?.message}</p>
          <button 
            onClick={this.handleRetry}
            style={{ 
              marginTop: '10px',
              padding: '8px 16px',
              backgroundColor: '#1890ff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            重试
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default FabricErrorBoundary;