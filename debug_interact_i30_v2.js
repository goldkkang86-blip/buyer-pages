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

    // Click 'i30'
    const success = await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('label'));
        const target = labels.find(l => l.innerText.replace(/\s/g, '').includes('i30(')); // i30 (386)
        if (target) {
            target.click();
            return true;
        }
        return false;
    });

    if (success) {
        console.log('Clicked i30. Waiting for sub-list...');
        await new Promise(r => setTimeout(r, 2000));

        // Extract submodels
        const submodels = await page.evaluate(() => {
            const results = [];
            // Submodels should now be visible or added to DOM
            // Look for checked inputs or inputs near 'i30'
            document.querySelectorAll('input[name="classCode"]').forEach(input => {
                const parent = input.closest('li');
                const text = parent ? parent.innerText : '';
                if (text.includes('i30') || text.includes('CW')) {
                    results.push({ text: text.trim(), id: input.value });
                }
            });
            return results;
        });
        console.log('--- i30 Submodels ---');
        console.log(submodels);
    } else {
        console.log('Failed to find i30 label.');
    }

    await browser.close();
})();
