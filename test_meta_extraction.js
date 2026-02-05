// TEST SCRIPT: Direct Meta Tag Extraction Test
const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();

    // Use a real KB차차차 URL (update this with actual URL from your data)
    await page.goto('https://www.kbchachacha.com/public/car/detail.kbc?carSeq=27918510',
        { waitUntil: 'domcontentloaded', timeout: 30000 });

    const result = await page.evaluate(() => {
        // Method 1: Try standard meta description
        const desc1 = document.querySelector('meta[name="description"]')?.content;
        console.log('Standard Meta:', desc1);

        // Method 2: Try OG description
        const desc2 = document.querySelector('meta[property="og:description"]')?.content;
        console.log('OG Meta:', desc2);

        // Method 3: Check if they exist at all
        const allMetas = Array.from(document.querySelectorAll('meta')).map(m => ({
            name: m.getAttribute('name'),
            property: m.getAttribute('property'),
            content: m.getAttribute('content')?.substring(0, 100)
        }));

        return {
            desc1,
            desc2,
            allMetas: allMetas.filter(m => m.content && m.content.includes('현대'))
        };
    });

    console.log('\n=== RESULTS ===');
    console.log('Standard Description:', result.desc1);
    console.log('OG Description:', result.desc2);
    console.log('\nAll Meta Tags with "현대":', JSON.stringify(result.allMetas, null, 2));

    // Test fuel extraction
    const desc = result.desc2 || result.desc1 || '';
    console.log('\n=== FUEL EXTRACTION TEST ===');
    console.log('Description used:', desc);
    console.log('Contains 가솔린?', desc.includes('가솔린'));
    console.log('Contains 디젤?', desc.includes('디젤'));

    await browser.close();
})();
