const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();

    // Genesis EQ900 URL (Maker 101, Class 1148) - or just main search
    // Using a known URL with many results
    const url = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=101&classCode=1148'; // Genesis EQ900

    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    // Dump pagination HTML
    const paginationHTML = await page.evaluate(() => {
        const el = document.querySelector('.paginate') || document.querySelector('.pagination') || document.querySelector('.page-box');
        return el ? el.outerHTML : 'Pagination Element Not Found';
    });

    console.log('\n--- Pagination HTML ---');
    console.log(paginationHTML);
    console.log('-----------------------\n');

    // Check specific selectors
    const selectors = await page.evaluate(() => {
        return {
            'a.next': !!document.querySelector('a.next'),
            '.btn-next': !!document.querySelector('.btn-next'),
            'a.btn-next': !!document.querySelector('a.btn-next'),
            '.paginate a': document.querySelectorAll('.paginate a').length,
            '.paginate strong': document.querySelector('.paginate strong')?.innerText
        };
    });
    console.log(selectors);

    await browser.close();
})();
