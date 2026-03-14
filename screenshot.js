const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: true
  });
  const page = await browser.newPage();
  
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  await page.screenshot({ path: 'screenshot.png', fullPage: true });
  
  console.log('Screenshot capturada com sucesso em screenshot.png');
  
  await browser.close();
})();
