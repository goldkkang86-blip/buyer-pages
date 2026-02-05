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

    // Hyundai (101)
    const url = 'https://www.kbchachacha.com/public/search/main.kbc#!?makerCode=101';

    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2' });

    // Wait for Model List
    // Selector for model list items inside the filter area
    // Usually: .check_list, .model-list, or inside .filter-list
    try {
        await page.waitForSelector('.checklist input[name="classCode"]', { timeout: 5000 });
        // Or confirm via text
    } catch (e) { }

    // Dump all "i30" related inputs/labels
    const models = await page.evaluate(() => {
        const results = [];
        // Inspect all inputs with name='classCode' (Model IDs)
        // Or iterate the list
        document.querySelectorAll('input[name="classCode"]').forEach(input => {
            const id = input.value;
            const label = input.nextElementSibling ? input.nextElementSibling.innerText : '';
            // Or look for label tag
            // KB Structure: <span class="check"> <input ...> <label>Name</label> </span>

            // Try to find the name. 
            // Often input parent has text.
            let name = label;
            if (!name) {
                const parent = input.closest('li') || input.parentElement;
                name = parent ? parent.innerText : 'Unknown';
            }

            if (name.includes('i30') || name.includes('30')) {
                results.push({ name: name.replace(/\n/g, '').trim(), id });
            }
        });
        return results;
    });

    console.log('\n--- i30 Variants Found ---');
    console.log(models);
    console.log('--------------------------\n');

    await browser.close();
})();
