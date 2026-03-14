/**
 * SSO 登录调试测试
 * 使用 Playwright 模拟 Chrome DevTools 调试
 */

import { test, expect, Page } from '@playwright/test';

test.describe('SSO 登录调试', () => {
  let page: Page;
  
  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    
    // 开启请求日志
    page.on('request', request => {
      const url = request.url();
      if (url.includes('sso') || url.includes('auth')) {
        console.log(`[Request] ${request.method()} ${url}`);
      }
    });
    
    page.on('response', response => {
      const url = response.url();
      if (url.includes('sso') || url.includes('auth')) {
        console.log(`[Response] ${response.status()} ${url}`);
      }
    });
    
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('SSO')) {
        console.log(`[Console] ${text}`);
      }
    });
  });

  test('检查 SSO SDK 加载', async () => {
    console.log('=== 测试：SSO SDK 加载 ===');
    
    // 访问登录页面
    await page.goto('http://localhost:1159/login', {
      waitUntil: 'networkidle',
      timeout: 30000
    });
    
    // 检查页面标题
    const title = await page.title();
    console.log('页面标题:', title);
    expect(title).toContain('高校房屋管理信息系统');
    
    // 检查 SSO 登录按钮
    const ssoButton = page.locator('button:has-text("统一身份认证登录")');
    const isButtonVisible = await ssoButton.isVisible();
    console.log('SSO 登录按钮:', isButtonVisible ? '✓ 存在' : '✗ 不存在');
    
    // 检查 SDK 是否加载
    const synossoLoaded = await page.evaluate(() => {
      return typeof (window as any).SYNOSSO !== 'undefined';
    });
    console.log('SYNOSSO SDK:', synossoLoaded ? '✓ 已加载' : '✗ 未加载');
    
    // 截图
    await page.screenshot({ path: 'apps/web/tests/e2e/screenshots/sso-login-page.png' });
    
    if (!synossoLoaded) {
      console.log('SDK 未加载，尝试手动加载...');
      
      // 手动加载 SDK
      const loadResult = await page.evaluate(() => {
        return new Promise<{ success: boolean; error?: string }>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://chungjee.familyds.org:9843/webman/sso/synoSSO-1.0.0.js';
          script.onload = () => resolve({ success: true });
          script.onerror = () => resolve({ success: false, error: '加载失败' });
          document.head.appendChild(script);
        });
      });
      
      console.log('手动加载 SDK:', loadResult.success ? '✓ 成功' : `✗ 失败 - ${loadResult.error}`);
    }
  });

  test('检查 SSO 配置', async () => {
    console.log('=== 测试：SSO 配置 ===');
    
    // 获取后端 SSO 配置
    const response = await page.goto('http://localhost:30000/api/v1/auth/sso/config');
    const data = await response?.json();
    
    console.log('SSO 配置:', JSON.stringify(data, null, 2));
    
    expect(data?.success).toBe(true);
    expect(data?.data.ssoEnabled).toBe(true);
    console.log('SSO 已启用:', data?.data.ssoEnabled);
    console.log('SSO Server:', data?.data.ssoServerUrl);
    console.log('App ID:', data?.data.appId);
  });

  test('检查 Token 交换端点', async () => {
    console.log('=== 测试：Token 交换端点 ===');
    
    // 测试无效的 token（应该返回 401）
    const response = await page.goto(
      'http://localhost:30000/api/v1/auth/sso/exchange?access_token=test_invalid_token'
    );
    const data = await response?.json();
    
    console.log('Token 交换响应:', JSON.stringify(data, null, 2));
    console.log('响应状态:', response?.status());
    
    // 预期返回 401（token 无效）
    expect(response?.status()).toBe(401);
    console.log('✓ Token 验证逻辑正常工作（无效 token 返回 401）');
  });

  test.afterEach(async () => {
    await page.close();
  });
});
