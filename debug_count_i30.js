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

    // Wait for list or total count
    try {
        await page.waitForSelector('.result-txt', { timeout: 5000 });
    } catch (e) { }

    const info = await page.evaluate(() => {
        const resultTxt = document.querySelector('.result-txt');
        const countSpan = document.querySelector('.result-txt span') || document.querySelector('.total .num');

        return {
            fullText: resultTxt ? resultTxt.innerText : 'Not Found',
            count: countSpan ? countSpan.innerText : 'Not Found'
        };
    });

    console.log('\n--- Page Result Info ---');
    console.log(info);
    console.log('------------------------\n');

    await browser.close();
})();
