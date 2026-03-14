import { test, expect, chromium, Page } from '@playwright/test';

test.describe('Visualization Module E2E Tests', () => {
  let page: Page;

  test.beforeAll(async () => {
    const browser = await chromium.launch();
    page = await browser.newPage();
    await page.goto('/visualization');
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('should load visualization page', async () => {
    await expect(page.locator('h2')).toContainText('房源可视化');
  });

  test('should switch between view modes', async () => {
    const svgButton = page.getByText('SVG模式');
    const mapButton = page.getByText('地图模式');
    const fabricButton = page.getByText('绘制模式');

    await svgButton.click();
    await expect(svgButton).toHaveClass(/primary/);

    await mapButton.click();
    await expect(mapButton).toHaveClass(/primary/);

    await fabricButton.click();
    await expect(fabricButton).toHaveClass(/primary/);
  });

  test('should handle DXF import', async () => {
    // Switch to Fabric mode
    await page.getByText('绘制模式').click();

    // Upload DXF file
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByText('DXF 文件导入').click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(['test/fixtures/sample.dxf']);

    // Wait for import to complete
    await expect(page.getByText('DXF import successful')).toBeVisible();
  });

  test('should handle drawing operations', async () => {
    // Switch to Fabric mode
    await page.getByText('绘制模式').click();

    // Select wall tool
    await page.getByText('Wall').click();

    // Draw a wall (simulate mouse events)
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 100, y: 100 } });
    await canvas.click({ position: { x: 300, y: 100 } });

    // Verify wall is created
    await expect(page.getByText('Objects: 1/1000')).toBeVisible();
  });

  test('should handle undo/redo operations', async () => {
    // Switch to Fabric mode
    await page.getByText('绘制模式').click();

    // Draw something
    await page.getByText('Wall').click();
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 100, y: 100 } });
    await canvas.click({ position: { x: 300, y: 100 } });

    // Undo
    await page.getByText('Undo').click();
    await expect(page.getByText('Objects: 0/1000')).toBeVisible();

    // Redo
    await page.getByText('Redo').click();
    await expect(page.getByText('Objects: 1/1000')).toBeVisible();
  });

  test('should handle export operations', async () => {
    // Switch to Fabric mode
    await page.getByText('绘制模式').click();

    // Export DXF
    const downloadPromise = page.waitForEvent('download');
    await page.getByText('Export DXF').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.dxf');

    // Export SVG
    const svgDownloadPromise = page.waitForEvent('download');
    await page.getByText('Export SVG').click();
    const svgDownload = await svgDownloadPromise;
    expect(svgDownload.suggestedFilename()).toContain('.svg');

    // Export PNG
    const pngDownloadPromise = page.waitForEvent('download');
    await page.getByText('Export PNG').click();
    const pngDownload = await pngDownloadPromise;
    expect(pngDownload.suggestedFilename()).toContain('.png');
  });

  test('should handle layer management', async () => {
    // Switch to Fabric mode
    await page.getByText('绘制模式').click();

    // Toggle layer visibility
    const wallsCheckbox = page.getByLabel('Walls', { exact: true });
    await wallsCheckbox.uncheck();
    await wallsCheckbox.check();

    // Change layer color
    const colorInput = page.locator('input[type="color"]').first();
    await colorInput.fill('#ff0000');
  });

  test('should handle dimension display', async () => {
    // Switch to Fabric mode
    await page.getByText('绘制模式').click();

    // Show dimensions
    await page.getByText('Show Dimensions').click();
    await expect(page.getByText('Hide Dimensions')).toBeVisible();

    // Hide dimensions
    await page.getByText('Hide Dimensions').click();
    await expect(page.getByText('Show Dimensions')).toBeVisible();
  });
});