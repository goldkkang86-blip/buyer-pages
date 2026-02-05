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

    // Find label with 'i30'
    const i30Label = await page.evaluateHandle(() => {
        const labels = Array.from(document.querySelectorAll('label'));
        return labels.find(l => l.innerText.trim().startsWith('i30'));
    });

    if (i30Label) {
        console.log('Found i30 label. Clicking...');
        await i30Label.click();

        // Wait for sub-list to appear
        await new Promise(r => setTimeout(r, 2000));

        // Screenshot
        await page.screenshot({ path: 'hyundai_i30_submodels.png', fullPage: true });

        // Extract submodels
        const submodels = await page.evaluate(() => {
            const results = [];
            document.querySelectorAll('input[type="checkbox"]').forEach(input => {
                // Capture check status and value
                const parent = input.closest('li');
                if (parent && parent.innerText) {
                    results.push({
                        text: parent.innerText.replace(/\n/g, ' ').trim(),
                        val: input.value,
                        isSub: input.checked // Just a guess, or check hierarchy
                    });
                }
            });
            return results;
        });
        console.log('--- Inputs found ---');
        // Filter likely submodels (if they appear after click)
        const i30Related = submodels.filter(s => s.text.includes('i30') || s.text.includes('CW') || s.text.includes('GD') || s.text.includes('PD'));
        console.log(i30Related);
    } else {
        console.log('i30 label not found');
    }

    await browser.close();
})();
