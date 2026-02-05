const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    await page.goto('https://www.kbchachacha.com/public/search/main.kbc', { waitUntil: 'networkidle2' });

    console.log('--- Inspecting Brand IDs ---');
    const brands = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('.checkList__manufacturer__title a')).map(a => ({
            name: a.querySelector('span')?.innerText,
            href: a.getAttribute('href')
        }));
    });
    console.log(JSON.stringify(brands, null, 2));

    // Wait a bit and click Hyundai to see models
    console.log('--- Clicking Hyundai ---');
    await page.evaluate(() => {
        const hyundai = Array.from(document.querySelectorAll('.checkList__manufacturer__title a')).find(a => a.innerText.includes('현대'));
        if (hyundai) hyundai.click();
    });

    await new Promise(r => setTimeout(r, 5000));

    console.log('--- Inspecting Model IDs for Hyundai ---');
    const models = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('.checkList__model__title a')).map(a => ({
            name: a.querySelector('span')?.innerText,
            href: a.getAttribute('href')
        }));
    });
    console.log(JSON.stringify(models, null, 2));

    await browser.close();
})();
