const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({
        headless: false,
        args: ['--disable-blink-features=AutomationControlled']
    });
    const page = await browser.newPage();

    // Stealth
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    await page.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });

    const url = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=101';

    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    // Scroll a bit to render lazy content
    await page.evaluate(() => window.scrollBy(0, 500));
    await new Promise(r => setTimeout(r, 2000));

    // Screenshot
    await page.screenshot({ path: 'hyundai_models.png', fullPage: true });
    console.log('Screenshot saved to hyundai_models.png');

    await browser.close();
})();
