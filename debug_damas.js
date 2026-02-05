const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: false }); // Visible
    const page = await browser.newPage();

    // Target Damas URL
    const url = 'https://www.kbchachacha.com/public/car/detail.kbc?carSeq=27964147';

    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // 1. Dump Title & Meta
    const title = await page.title();
    console.log(`\nTitle: ${title}`);

    const metaDesc = await page.evaluate(() => {
        return document.querySelector('meta[name="description"]')?.content ||
            document.querySelector('meta[property="og:description"]')?.content || 'No Meta Desc';
    });
    console.log(`Meta Desc: ${metaDesc}`);

    // 2. Dump Table Keys
    console.log('\n--- Table Keys Analysis ---');
    const tableKeys = await page.evaluate(() => {
        const keys = [];
        const cells = document.querySelectorAll('th, td, dt, dd, li');
        cells.forEach(el => {
            const txt = el.innerText.trim();
            // Just basic filtering to avoid too much noise
            if (txt.length < 20 && (
                txt.includes('연료') || txt.includes('유종') ||
                txt.includes('연식') || txt.includes('년식') ||
                txt.includes('주행') || txt.includes('거리') ||
                txt.includes('배기') || txt.includes('색상') ||
                txt.includes('변속기') || txt.includes('미션')
            )) {
                keys.push({
                    tag: el.tagName,
                    text: txt,
                    nextStart: el.nextElementSibling ? el.nextElementSibling.innerText.substring(0, 10) : 'NULL'
                });
            }
        });
        return keys;
    });

    console.log(tableKeys);

    await browser.close();
})();
