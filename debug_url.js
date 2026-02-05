const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();

    // Test 1: makerCode + classCode (from the site's JS)
    const testUrl = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=101&classCode=1101';
    console.log(`Testing URL: ${testUrl}`);

    await page.goto(testUrl, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 10000)); // Long wait for AJAX

    const html = await page.content();
    fs.writeFileSync('debug_url_test.html', html, 'utf-8');

    const items = await page.evaluate(() => {
        return document.querySelectorAll('.list-in .area, .car-list-wrap .area').length;
    });

    console.log(`Items found: ${items}`);

    if (items === 0) {
        // Try clicking if URL failed
        console.log('Zero items found via URL. Attempting one direct click to see if it triggers rendering...');
        await page.evaluate(() => {
            const h = Array.from(document.querySelectorAll('.checkList__manufacturer__title a')).find(a => a.innerText.includes('현대'));
            if (h) h.click();
        });
        await new Promise(r => setTimeout(r, 5000));
        const itemsAfterClick = await page.evaluate(() => {
            return document.querySelectorAll('.list-in .area, .car-list-wrap .area').length;
        });
        console.log(`Items after click: ${itemsAfterClick}`);
    }

    await browser.close();
})();
