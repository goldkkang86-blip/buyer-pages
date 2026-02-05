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
    await page.goto(url, { waitUntil: 'networkidle2' });

    // Dump HTML where 'i30' is found
    const htmlDump = await page.evaluate(() => {
        const bodyHtml = document.body.innerHTML;
        const idx = bodyHtml.indexOf('i30');
        if (idx !== -1) {
            // Context: 500 chars before and after
            return bodyHtml.substring(Math.max(0, idx - 500), Math.min(bodyHtml.length, idx + 1000));
        }
        return 'i30 not found in HTML';
    });

    console.log('\n--- HTML Context ---');
    console.log(htmlDump);
    console.log('--------------------\n');

    await browser.close();
})();
