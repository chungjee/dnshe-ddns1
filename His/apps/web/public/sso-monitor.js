/**
 * SSO 登录流程监控脚本
 * 使用方法：
 * 1. 打开 Chrome DevTools (F12)
 * 2. 进入 Console 标签
 * 3. 粘贴此脚本并回车
 */

(function() {
  const SSO_DEBUG = {
    enabled: true,
    
    // 监控控制台日志
    monitorConsole: function() {
      const originalLog = console.log;
      const originalError = console.error;
      const originalWarn = console.warn;
      
      console.log = function(...args) {
        if (args[0]?.toString().includes('SSO')) {
          this._ssolog('[SSO LOG]', ...args);
        }
        originalLog.apply(console, args);
      };
      
      console.error = function(...args) {
        if (args[0]?.toString().includes('SSO')) {
          this._ssolog('[SSO ERROR]', ...args);
        }
        originalError.apply(console, args);
      };
      
      console._ssolog = function(...args) {
        originalLog.apply(console, ['%c[SSO DEBUG]', 'color: #1890ff; font-weight: bold;', ...args]);
      };
      
      console._ssolog('SSO 监控已启动');
    },
    
    // 监控网络请求
    monitorNetwork: function() {
      const originalFetch = window.fetch;
      const originalXHR = window.XMLHttpRequest;
      
      // Monitor fetch
      window.fetch = function(...args) {
        const url = args[0]?.toString() || '';
        if (url.includes('sso') || url.includes('auth')) {
          console._ssolog('Fetch 请求:', url, args[1]);
        }
        return originalFetch.apply(this, args).then(response => {
          if (url.includes('sso') || url.includes('auth')) {
            console._ssolog('Fetch 响应:', url, response.status);
          }
          return response;
        });
      };
      
      // Monitor XHR
      const proxiedXHR = function() {
        const xhr = new originalXHR();
        const originalOpen = xhr.open;
        const originalSend = xhr.send;
        
        xhr.open = function(method, url, ...rest) {
          if (url.toString().includes('sso') || url.toString().includes('auth')) {
            console._ssolog('XHR 请求:', method, url.toString());
          }
          return originalOpen.apply(xhr, [method, url, ...rest]);
        };
        
        xhr.send = function(...args) {
          xhr.addEventListener('load', function() {
            if (this.responseURL?.includes('sso') || this.responseURL?.includes('auth')) {
              console._ssolog('XHR 响应:', this.responseURL, this.status, this.responseText?.substring(0, 200));
            }
          });
          return originalSend.apply(xhr, args);
        };
        
        return xhr;
      };
      
      window.XMLHttpRequest = proxiedXHR;
      console._ssolog('网络监控已启动');
    },
    
    // 检查 SDK 状态
    checkSDK: function() {
      console._ssolog('=== SSO SDK 状态检查 ===');
      console._ssolog('window.SYNOSSO:', window.SYNOSSO ? '✓ 已加载' : '✗ 未加载');
      
      if (window.SYNOSSO) {
        console._ssolog('SYNOSSO.init:', typeof window.SYNOSSO.init);
        console._ssolog('SYNOSSO.login:', typeof window.SYNOSSO.login);
        console._ssolog('SYNOSSO.logout:', typeof window.SYNOSSO.logout);
      }
      
      console._ssolog('当前 URL:', window.location.href);
      console._ssolog('Hash:', window.location.hash);
      console._ssolog('========================');
    },
    
    // 启动所有监控
    start: function() {
      this.monitorConsole();
      this.monitorNetwork();
      this.checkSDK();
      
      console.log('%c[SSO Monitor] 监控已启动 - 现在可以进行 SSO 登录测试', 'color: #52c41a; font-size: 14px; font-weight: bold;');
      console.log('提示：点击 SSO 登录按钮后，控制台会显示详细的请求和响应信息');
    }
  };
  
  // 自动启动
  SSO_DEBUG.start();
  
  // 暴露到全局以便手动调用
  window.SSO_DEBUG = SSO_DEBUG;
})();
