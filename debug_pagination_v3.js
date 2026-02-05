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

    // Correct IDs: Genesis (189) EQ900 (2683)
    const url = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=189&classCode=2683';

    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    const title = await page.title();
    console.log(`Title: ${title}`);

    // Wait for list
    try {
        await page.waitForSelector('.list-in .area', { timeout: 5000 });
        console.log('List loaded.');
    } catch (e) {
        console.log('List wait timeout.');
    }

    // Dump pagination HTML
    const paginationInfo = await page.evaluate(() => {
        const el = document.querySelector('.paginate') || document.querySelector('.pagination') || document.querySelector('.page-box');
        const nextBtn = document.querySelector('.paginate .next') || document.querySelector('a.next');
        const pages = document.querySelectorAll('.paginate a');

        return {
            html: el ? el.outerHTML : 'Not Found',
            nextSelector: nextBtn ? (nextBtn.className ? '.' + nextBtn.className.split(' ').join('.') : 'No Class') : 'Not Found',
            pageCount: pages.length
        };
    });

    console.log('\n--- Pagination Info ---');
    console.log(paginationInfo);
    console.log('-----------------------\n');

    await browser.close();
})();
