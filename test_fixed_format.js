// 고정 양식 데이터 추출 테스트
const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();

    await page.goto('https://www.kbchachacha.com/public/car/detail.kbc?carSeq=27750715',
        { waitUntil: 'networkidle2', timeout: 30000 });

    console.log('Page loaded, extracting fixed format data...');
    await page.waitForTimeout(3000);

    const result = await page.evaluate(() => {
        const data = {};

        // Method 1: Find info from "vs-pill" elements (스크린샷에 보이는 구조)
        const pills = document.querySelectorAll('.vs-pill');
        pills.forEach(pill => {
            const label = pill.querySelector('.vs-pill__label')?.innerText.trim();
            const value = pill.querySelector('.vs-pill__value')?.innerText.trim();
            if (label && value) {
                console.log(`Found pill: ${label} = ${value}`);
                data[label] = value;
            }
        });

        // Method 2: Find table rows with specs
        const tables = document.querySelectorAll('table');
        tables.forEach(table => {
            const rows = table.querySelectorAll('tr');
            rows.forEach(row => {
                const ths = row.querySelectorAll('th');
                const tds = row.querySelectorAll('td');
                if (ths.length > 0 && tds.length > 0) {
                    for (let i = 0; i < Math.min(ths.length, tds.length); i++) {
                        const key = ths[i].innerText.trim();
                        const val = tds[i].innerText.trim();
                        if (key && val) {
                            console.log(`Found table data: ${key} = ${val}`);
                            data[key] = val;
                        }
                    }
                }
            });
        });

        return data;
    });

    console.log('\n=== EXTRACTED DATA ===');
    console.log(JSON.stringify(result, null, 2));

    await browser.close();
})();
