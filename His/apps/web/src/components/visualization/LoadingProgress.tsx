import React from 'react';

interface LoadingProgressProps {
  progress: number;
  message: string;
}

const LoadingProgress: React.FC<LoadingProgressProps> = ({ progress, message }) => {
  return (
    <div style={{
      padding: '20px',
      textAlign: 'center'
    }}>
      <div style={{
        width: '200px',
        height: '8px',
        backgroundColor: '#f5f5f5',
        border: '1px solid #e8e8e8',
        borderRadius: '4px',
        margin: '0 auto 10px'
      }}>
        <div style={{
          width: `${progress}%`,
          height: '100%',
          backgroundColor: '#1890ff',
          borderRadius: '4px',
          transition: 'width 0.3s ease'
        }} />
      </div>
      <p>{message}</p>
    </div>
  );
};

export default LoadingProgress;