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

    const url = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=101&classCode=1148';

    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    const title = await page.title();
    console.log(`Title: ${title}`);

    // Wait a bit
    await new Promise(r => setTimeout(r, 2000));

    // Dump pagination HTML
    const paginationHTML = await page.evaluate(() => {
        const el = document.querySelector('.paginate') || document.querySelector('.pagination') || document.querySelector('.page-box');
        return el ? el.outerHTML : 'Pagination Element Not Found';
    });

    console.log('\n--- Pagination HTML ---');
    console.log(paginationHTML);
    console.log('-----------------------\n');

    await browser.close();
})();
