import { test, expect, chromium, Page } from '@playwright/test';

test.describe('His2026 Core Features E2E Tests', () => {
  let page: Page;
  let storageState: any;

  test.beforeAll(async ({ baseURL }) => {
    const browser = await chromium.launch();
    page = await browser.newPage();
    await page.goto(baseURL || 'https://chungjee.cc.cd:1159');
  });

  test.afterAll(async () => {
    await page.close();
  });

  test.describe('Authentication', () => {
    test('should display login page', async () => {
      await page.goto('/login');
      await expect(page.locator('h2')).toContainText('登录');
    });

    test('should login successfully with valid credentials', async () => {
      await page.goto('/login');
      
      // Fill login form
      await page.fill('input[placeholder*="用户名"]', 'opencode');
      await page.fill('input[placeholder*="密码"]', '123456');
      
      // Submit form
      await page.click('button[type="submit"]');
      
      // Wait for navigation
      await page.waitForURL(/\/dashboard|^\//);
      
      // Verify login success
      await expect(page.locator('text=OpenCode')).toBeVisible();
    });

    test('should show error with invalid credentials', async () => {
      await page.goto('/login');
      
      // Fill invalid credentials
      await page.fill('input[placeholder*="用户名"]', 'invaliduser');
      await page.fill('input[placeholder*="密码"]', 'wrongpassword');
      
      // Submit form
      await page.click('button[type="submit"]');
      
      // Wait for error message
      await page.waitForSelector('text=用户名或密码错误');
    });

    test('should logout successfully', async () => {
      // Login first
      await page.goto('/login');
      await page.fill('input[placeholder*="用户名"]', 'opencode');
      await page.fill('input[placeholder*="密码"]', '123456');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/dashboard|^\//);
      
      // Logout
      await page.click('text=退出');
      
      // Verify redirected to login
      await page.waitForURL(/\/login/);
    });
  });

  test.describe('Campus Management', () => {
    test.beforeEach(async () => {
      // Login before each campus test
      await page.goto('/login');
      await page.fill('input[placeholder*="用户名"]', 'opencode');
      await page.fill('input[placeholder*="密码"]', '123456');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/dashboard|^\//);
    });

    test('should navigate to campus page', async () => {
      await page.goto('/campus');
      await expect(page.locator('h2')).toContainText('校区管理');
    });

    test('should display campus list', async () => {
      await page.goto('/campus');
      
      // Wait for table to load
      await page.waitForSelector('table');
      
      // Verify campus data is displayed
      await expect(page.locator('text=主校区')).toBeVisible();
    });

    test('should create new campus', async () => {
      await page.goto('/campus');
      
      // Click create button
      await page.click('button:has-text("新增校区")');
      
      // Wait for modal
      await page.waitForSelector('.ant-modal');
      
      // Fill form
      await page.fill('input[placeholder*="校区名称"]', '测试校区');
      await page.fill('input[placeholder*="校区编码"]', 'TEST_' + Date.now());
      
      // Submit
      await page.click('button:has-text("确定")');
      
      // Wait for success message
      await page.waitForSelector('text=创建成功');
    });
  });

  test.describe('Building Management', () => {
    test.beforeEach(async () => {
      await page.goto('/login');
      await page.fill('input[placeholder*="用户名"]', 'opencode');
      await page.fill('input[placeholder*="密码"]', '123456');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/dashboard|^\//);
    });

    test('should navigate to building page', async () => {
      await page.goto('/building');
      await expect(page.locator('h2')).toContainText('楼栋管理');
    });

    test('should display building list', async () => {
      await page.goto('/building');
      await page.waitForSelector('table');
    });

    test('should create new building', async () => {
      await page.goto('/building');
      
      // Click create button
      await page.click('button:has-text("新增楼栋")');
      
      // Wait for modal
      await page.waitForSelector('.ant-modal');
      
      // Fill required fields
      await page.click('.ant-select-selector');
      await page.click('.ant-select-item:has-text("主校区")');
      await page.fill('input[placeholder*="楼栋编码"]', 'TEST_BLD_' + Date.now());
      await page.fill('input[placeholder*="楼栋名称"]', '测试楼栋');
      
      // Submit
      await page.click('button:has-text("确定")');
    });
  });

  test.describe('Room Management', () => {
    test.beforeEach(async () => {
      await page.goto('/login');
      await page.fill('input[placeholder*="用户名"]', 'opencode');
      await page.fill('input[placeholder*="密码"]', '123456');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/dashboard|^\//);
    });

    test('should navigate to room page', async () => {
      await page.goto('/room');
      await expect(page.locator('h2')).toContainText('房间管理');
    });

    test('should display room list', async () => {
      await page.goto('/room');
      await page.waitForSelector('table');
    });
  });

  test.describe('Navigation', () => {
    test.beforeEach(async () => {
      await page.goto('/login');
      await page.fill('input[placeholder*="用户名"]', 'opencode');
      await page.fill('input[placeholder*="密码"]', '123456');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/dashboard|^\//);
    });

    test('should navigate to dashboard', async () => {
      await page.goto('/dashboard');
      await expect(page.locator('h2')).toContainText('工作台');
    });

    test('should navigate through main menu items', async () => {
      const menuItems = [
        { name: '校区管理', url: '/campus' },
        { name: '楼栋管理', url: '/building' },
        { name: '楼层管理', url: '/floor' },
        { name: '房间管理', url: '/room' },
      ];

      for (const item of menuItems) {
        await page.goto(item.url);
        await expect(page.locator('h2')).toContainText(item.name);
      }
    });
  });
});
