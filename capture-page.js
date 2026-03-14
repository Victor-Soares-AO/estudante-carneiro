const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    
    console.log('Navegando para http://localhost:3000...');
    await page.goto('http://localhost:3000', { 
      waitUntil: 'networkidle2',
      timeout: 10000 
    });
    
    console.log('Capturando screenshot...');
    await page.screenshot({ 
      path: 'page-screenshot.png', 
      fullPage: true 
    });
    
    console.log('Screenshot salvo em page-screenshot.png');
    
    // Capturar informações da página
    const pageInfo = await page.evaluate(() => {
      return {
        title: document.title,
        hasNavbar: !!document.querySelector('nav'),
        hasHero: !!document.querySelector('[class*="hero"]') || !!document.querySelector('h1'),
        hasFilters: !!document.querySelector('select') || !!document.querySelector('[class*="filter"]'),
        hasCards: !!document.querySelector('[class*="card"]'),
        hasButtons: document.querySelectorAll('button').length,
        bodyClasses: document.body.className,
        mainContent: document.body.innerText.substring(0, 500)
      };
    });
    
    console.log('\nInformações da página:');
    console.log(JSON.stringify(pageInfo, null, 2));
    
    await browser.close();
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  }
})();
