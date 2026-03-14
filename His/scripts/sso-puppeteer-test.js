/**
 * SSO 登录自动化测试脚本
 * 使用 Puppeteer 模拟 Chrome DevTools 调试
 */

const puppeteer = require('puppeteer');

(async () => {
  console.log('=== SSO Puppeteer 调试测试 ===\n');
  
  const browser = await puppeteer.launch({
    headless: false,
    devtools: true,
    args: ['--start-maximized']
  });
  
  const page = await browser.newPage();
  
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
  
  console.log('1. 访问登录页面...');
  await page.goto('http://localhost:1159/login', { waitUntil: 'networkidle2' });
  
  console.log('2. 检查页面标题...');
  const title = await page.title();
  console.log(`   页面标题：${title}`);
  
  console.log('3. 检查 SSO 登录按钮...');
  const ssoButton = await page.$('button:contains("统一身份认证登录")');
  if (ssoButton) {
    console.log('   ✓ SSO 登录按钮存在');
  } else {
    console.log('   ✗ SSO 登录按钮不存在');
  }
  
  console.log('4. 检查 SYNOSSO SDK...');
  const synossoLoaded = await page.evaluate(() => {
    return typeof window.SYNOSSO !== 'undefined';
  });
  console.log(`   SYNOSSO SDK: ${synossoLoaded ? '✓ 已加载' : '✗ 未加载'}`);
  
  console.log('5. 检查环境变量...');
  const envConfig = await page.evaluate(() => {
    return {
      ssoServerUrl: typeof SSO_CONFIG !== 'undefined' ? SSO_CONFIG.oauthserver_url : 'N/A',
      appId: typeof SSO_CONFIG !== 'undefined' ? SSO_CONFIG.app_id : 'N/A',
      redirectUri: typeof SSO_CONFIG !== 'undefined' ? SSO_CONFIG.redirect_uri : 'N/A'
    };
  });
  console.log(`   SSO Server: ${envConfig.ssoServerUrl}`);
  console.log(`   App ID: ${envConfig.appId}`);
  console.log(`   Redirect URI: ${envConfig.redirectUri}`);
  
  console.log('\n=== 测试完成 ===');
  console.log('提示：浏览器窗口已打开，可以手动测试 SSO 登录流程');
  console.log('按 Ctrl+C 退出\n');
  
  // 保持浏览器打开
})();
