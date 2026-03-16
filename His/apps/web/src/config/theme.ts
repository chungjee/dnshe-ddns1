// 主题配置
export interface ThemeConfig {
  mode: 'light' | 'dark';
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
}

export const LIGHT_THEME: ThemeConfig = {
  mode: 'light',
  primaryColor: '#1890ff',
  backgroundColor: '#f0f2f5',
  textColor: '#333333',
  borderColor: '#e8e8e8',
};

export const DARK_THEME: ThemeConfig = {
  mode: 'dark',
  primaryColor: '#1890ff',
  backgroundColor: '#141414',
  textColor: '#ffffff',
  borderColor: '#303030',
};

// 主题切换 Hook
import { useState, useEffect } from 'react';

export const useTheme = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.body.setAttribute('data-theme', savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.body.setAttribute('data-theme', newTheme);
  };

  return { theme, toggleTheme };
};
