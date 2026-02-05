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

    const url = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=101&classCode=1131';
    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    let totalItems = 0;
    let pageNum = 1;

    // Loop
    while (pageNum <= 20) {
        // Wait for list
        try {
            await page.waitForSelector('.list-in .area, .car-list .item', { visible: true, timeout: 3000 });
        } catch (e) {
            console.log(`Page ${pageNum}: No items found (Timeout).`);
            break;
        }

        const count = await page.evaluate(() => {
            return document.querySelectorAll('.list-in .area, .car-list .item').length;
        });

        console.log(`Page ${pageNum}: Found ${count} items.`);
        totalItems += count;

        if (count === 0) break;

        // Check Pagination HTML on current page
        const hasNext = await page.evaluate((curr) => {
            // Look for link to curr + 1
            const nextLink = document.querySelector(`a[href*="app.setPage(${curr + 1})"]`);
            // Or 'next' class
            const nextBtn = document.querySelector('.paginate .next');
            return !!nextLink || !!nextBtn;
        }, pageNum);

        // Try to go next
        pageNum++;
        const success = await page.evaluate((n) => {
            if (typeof app !== 'undefined' && app.setPage) {
                app.setPage(n);
                return true;
            }
            return false;
        }, pageNum);

        if (!success) {
            console.log('App.setPage failed.');
            break;
        }

        // Wait for reload (simple delay)
        await new Promise(r => setTimeout(r, 2000));
    }

    console.log(`\nTotal Explored: ${totalItems}`);
    await browser.close();
})();
