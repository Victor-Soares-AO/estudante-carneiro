const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: true
  });
  const page = await browser.newPage();
  
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  console.log('Navegando para http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  // Screenshot inicial (viewport)
  console.log('Capturando screenshot inicial...');
  await page.screenshot({ path: 'screenshot-initial.png', fullPage: false });
  
  // Aguardar um pouco para garantir que tudo carregou
  await page.waitForTimeout(1000);
  
  // Scroll down
  console.log('Fazendo scroll down...');
  await page.evaluate(() => window.scrollBy(0, 800));
  await page.waitForTimeout(500);
  
  // Screenshot após scroll
  console.log('Capturando screenshot após scroll...');
  await page.screenshot({ path: 'screenshot-scrolled.png', fullPage: false });
  
  // Screenshot da página completa
  console.log('Capturando screenshot da página completa...');
  await page.screenshot({ path: 'screenshot-full.png', fullPage: true });
  
  // Capturar console errors
  const consoleMessages = [];
  page.on('console', msg => {
    consoleMessages.push({
      type: msg.type(),
      text: msg.text()
    });
  });
  
  // Recarregar para capturar console messages
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  console.log('\n=== CONSOLE MESSAGES ===');
  consoleMessages.forEach(msg => {
    console.log(`[${msg.type.toUpperCase()}] ${msg.text}`);
  });
  
  console.log('\n=== ANÁLISE DA PÁGINA ===');
  
  // Analisar elementos da página
  const analysis = await page.evaluate(() => {
    const results = {};
    
    // 1. Navbar
    const navbar = document.querySelector('nav');
    results.navbar = {
      exists: !!navbar,
      hasLogo: !!document.querySelector('nav a[href="/"]'),
      logoText: document.querySelector('nav a[href="/"]')?.textContent?.trim(),
      hasNavLinks: document.querySelectorAll('nav a').length > 1,
      hasEntrarButton: !!document.querySelector('nav button:has-text("Entrar"), nav a:has-text("Entrar")'),
      hasRegistarButton: !!document.querySelector('nav button:has-text("Registar"), nav a:has-text("Registar")'),
      navLinksCount: document.querySelectorAll('nav a').length
    };
    
    // 2. Hero Section
    const heroTitle = document.querySelector('h1');
    const heroSubtitle = document.querySelector('h1 + p, .subtitle, [class*="subtitle"]');
    const searchBar = document.querySelector('input[type="search"], input[placeholder*="Procurar"], input[placeholder*="pesquisar"]');
    results.hero = {
      hasTitle: !!heroTitle,
      titleText: heroTitle?.textContent?.trim(),
      hasSubtitle: !!heroSubtitle,
      subtitleText: heroSubtitle?.textContent?.trim(),
      hasSearchBar: !!searchBar,
      searchPlaceholder: searchBar?.placeholder
    };
    
    // 3. Stats
    const statsSection = document.querySelector('[class*="stats"], [class*="estatisticas"]');
    const statElements = document.querySelectorAll('[class*="stat"]');
    results.stats = {
      hasStatsSection: !!statsSection,
      statsCount: statElements.length,
      hasSeparators: document.querySelectorAll('[class*="separator"], [class*="divider"]').length > 0
    };
    
    // 4. Filter Bar
    const filterBar = document.querySelector('[class*="filter"], [class*="filtro"]');
    const selectElements = document.querySelectorAll('select, [role="combobox"]');
    results.filters = {
      hasFilterBar: !!filterBar,
      selectCount: selectElements.length
    };
    
    // 5. Tutor Cards
    const cards = document.querySelectorAll('[class*="card"]');
    const firstCard = cards[0];
    results.cards = {
      count: cards.length,
      inGrid: !!document.querySelector('[class*="grid"]'),
      firstCardAnalysis: firstCard ? {
        hasAvatar: !!firstCard.querySelector('img[class*="avatar"], img[class*="rounded"]'),
        hasName: !!firstCard.querySelector('h2, h3, [class*="name"]'),
        hasRating: !!firstCard.querySelector('[class*="rating"], [class*="star"]'),
        hasBadges: firstCard.querySelectorAll('[class*="badge"]').length > 0,
        badgeCount: firstCard.querySelectorAll('[class*="badge"]').length,
        hasLocation: !!firstCard.textContent.match(/Porto|Lisboa|Coimbra|Braga/),
        hasPrice: !!firstCard.textContent.match(/€|EUR/),
        hasButton: !!firstCard.querySelector('button, a[class*="button"]'),
        buttonText: firstCard.querySelector('button, a[class*="button"]')?.textContent?.trim()
      } : null
    };
    
    // 6. Color Analysis
    const computedStyles = window.getComputedStyle(document.body);
    const allElements = document.querySelectorAll('*');
    const colors = new Set();
    allElements.forEach(el => {
      const style = window.getComputedStyle(el);
      if (style.color) colors.add(style.color);
      if (style.backgroundColor) colors.add(style.backgroundColor);
      if (style.borderColor) colors.add(style.borderColor);
    });
    
    results.colors = {
      uniqueColors: Array.from(colors).slice(0, 20),
      hasBlueAccent: Array.from(colors).some(c => c.includes('rgb') && c.match(/rgb\(.*?(\d+).*?(\d+).*?(\d+)/) && 
        (() => {
          const match = c.match(/rgb\(.*?(\d+).*?(\d+).*?(\d+)/);
          if (!match) return false;
          const [_, r, g, b] = match.map(Number);
          return b > r && b > g && b > 100;
        })()
      )
    };
    
    // 7. Layout & Spacing
    results.layout = {
      hasMaxWidth: !!document.querySelector('[class*="container"], [class*="max-w"]'),
      hasPadding: !!document.querySelector('[class*="p-"], [class*="px-"], [class*="py-"]'),
      hasGap: !!document.querySelector('[class*="gap-"]'),
      hasBorders: !!document.querySelector('[class*="border"]')
    };
    
    return results;
  });
  
  console.log(JSON.stringify(analysis, null, 2));
  
  console.log('\nScreenshots capturados com sucesso!');
  console.log('- screenshot-initial.png (viewport inicial)');
  console.log('- screenshot-scrolled.png (após scroll)');
  console.log('- screenshot-full.png (página completa)');
  
  await browser.close();
})();
