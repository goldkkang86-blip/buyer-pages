const puppeteer = require('puppeteer');
const fs = require('fs');

const CONFIG = {
    headless: false,
    minDelay: 1000,
    maxDelay: 3000,
    outputFile: 'cars_data.json',
    filterFile: 'brand_models.js',
    baseUrl: 'https://www.kbchachacha.com/public/search/main.kbc',
};

const args = process.argv.slice(2);
const isDiscoveryMode = args.includes('--discover');
const targetMakersArg = args[0] ? args[0].replace(/^"|"$/g, '') : '';
const targetModelsArg = args[1] ? args[1].replace(/^"|"$/g, '') : '';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    console.log('🚀 KB차차차 멀티 크롤러 시작 (v10: ROW-BASED TABLE FIX)...');
    if (isDiscoveryMode) await runDiscoveryMode();
    else await runCrawlingMode();
}

async function runDiscoveryMode() { console.log('🔍 [탐색 모드] (Skip)'); }

async function runCrawlingMode() {
    let browser;
    try {
        let brandModels = {};
        if (fs.existsSync(CONFIG.filterFile)) {
            try {
                const content = fs.readFileSync(CONFIG.filterFile, 'utf-8');
                const start = content.indexOf('{');
                const end = content.lastIndexOf('}');
                if (start !== -1 && end !== -1) brandModels = JSON.parse(content.substring(start, end + 1));
            } catch (e) { }
        }

        browser = await puppeteer.launch({
            headless: CONFIG.headless,
            defaultViewport: null,
            args: ['--start-maximized', '--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled']
        });

        const MAX_CARS_GLOBAL = 500; // Increased limit
        let currentTotal = 0;

        const targetMakers = targetMakersArg ? targetMakersArg.split(',').map(s => s.trim()).filter(Boolean) : [null];
        const targetModels = targetModelsArg ? targetModelsArg.split(',').map(s => s.trim()).filter(Boolean) : [null];
        let allCarsTotal = [];
        let crawledScopes = [];

        for (const makerName of targetMakers) {
            if (currentTotal >= MAX_CARS_GLOBAL) break;
            for (const modelName of targetModels) {
                if (currentTotal >= MAX_CARS_GLOBAL) break;

                let makerId = ''; let modelId = '';
                let isValidCombination = true; // Flag to track validity

                if (makerName && brandModels) {
                    if (brandModels.domestic && brandModels.domestic[makerName]) {
                        makerId = brandModels.domestic[makerName].id;
                        if (modelName) {
                            const m = brandModels.domestic[makerName].models.find(x => x.name === modelName);
                            if (m) modelId = m.id;
                            else isValidCombination = false; // Model not found in this Maker
                        }
                    } else if (brandModels.imported && brandModels.imported[makerName]) {
                        makerId = brandModels.imported[makerName].id;
                        if (modelName) {
                            const m = brandModels.imported[makerName].models.find(x => x.name === modelName);
                            if (m) modelId = m.id;
                            else isValidCombination = false; // Model not found
                        }
                    } else if (makerName === '쌍용') makerId = '104';
                }

                // SKIP if specific model was requested but not found for this maker
                if (modelName && !isValidCombination) {
                    // console.log(`   ⏭️ [Skip] ${makerName} has no model '${modelName}'`);
                    continue;
                }

                // If maker requested but ID not found (and not alias), log warning but default (or skip?)
                // Current behavior: if makerName given but no ID, it proceeds with empty vars -> All Cars. 
                // We should probably skip if makerName was provided but ID not found to avoid "All Cars" accident.
                if (makerName && !makerId) {
                    console.log(`⚠️ [Skip] Unknown Maker: ${makerName}`);
                    continue;
                }

                let targetUrl = CONFIG.baseUrl;

                // Capture Scope for sync
                crawledScopes.push({ maker: makerName, model: modelName });
                if (makerId) {
                    targetUrl += `#!?makerCode=${makerId}`;
                    if (modelId) targetUrl += `&classCode=${modelId}`;
                }

                const page = await browser.newPage();
                await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
                await page.goto(targetUrl, { waitUntil: 'networkidle2' });

                let basicCars = await scrapePagination(page, MAX_CARS_GLOBAL - currentTotal);
                await page.close();

                console.log(`📋 [${makerName || 'All'}] 목록 ${basicCars.length}개. 상세수집 시작...`);

                for (let i = 0; i < basicCars.length; i++) {
                    if (currentTotal >= MAX_CARS_GLOBAL) break;
                    const car = basicCars[i];
                    console.log(`   [${currentTotal + 1}] ${car.name}`);
                    await delay(Math.floor(Math.random() * (CONFIG.maxDelay - CONFIG.minDelay + 1)) + CONFIG.minDelay);

                    const details = await scrapeDetail(browser, car.link);

                    const finalFuel = details.details?.fuel || car.fuel || '';
                    const finalYear = details.details?.year || car.year || '';

                    allCarsTotal.push({
                        ...car,
                        ...details,
                        details: { ...details.details, fuel: finalFuel, year: finalYear },
                        fuel: finalFuel,
                        year: finalYear,
                        maker: makerName || 'Unknown',
                        model: modelName || 'Unknown'
                    });
                    currentTotal++;
                }
            }
        }

        // --- MERGE & SAVE LOGIC ---
        let finalData = [];
        let newCount = 0;

        if (fs.existsSync(CONFIG.outputFile)) {
            try {
                const existing = JSON.parse(fs.readFileSync(CONFIG.outputFile, 'utf-8'));
                if (Array.isArray(existing)) finalData = existing;
            } catch (e) {
                console.log('⚠️ 기존 데이터 읽기 실패 (손상됨?). 새로 작성합니다.');
            }
        }

        // SCOPE-BASED DELETION (Sync)
        if (crawledScopes.length > 0) {
            const initialCount = finalData.length;
            finalData = finalData.filter(oldCar => {
                const isMatch = crawledScopes.some(scope => {
                    const sameMaker = (oldCar.maker === scope.maker);
                    const sameModel = scope.model ? (oldCar.model === scope.model) : true;
                    return sameMaker && sameModel;
                });
                return !isMatch; // Keep if NOT match
            });
            const deletedCount = initialCount - finalData.length;
            if (deletedCount > 0) console.log(`🗑️ [Sync] 기존 데이터 ${deletedCount}개 삭제 (최신화 대기)`);
        }

        // Add new cars (Revserse to maintain Newest-First order)
        allCarsTotal.slice().reverse().forEach(newCar => {
            const isDuplicate = finalData.some(oldCar => oldCar.link === newCar.link);
            if (!isDuplicate) {
                finalData.unshift(newCar);
                newCount++;
            }
        });

        if (newCount > 0 || allCarsTotal.length > 0) {
            fs.writeFileSync(CONFIG.outputFile, JSON.stringify(finalData, null, 2), 'utf-8');
            fs.writeFileSync('data.js', `const CAR_DATA = ${JSON.stringify(finalData, null, 2)};`, 'utf-8');
            console.log(`\n✅ 저장 완료: 신규 ${newCount}개 추가 / 총 ${finalData.length}개 누적됨.`);
        } else {
            console.log(`\n⚠️ 신규 매물이 없습니다.`);
        }
    } catch (e) { console.error(e); }
    finally { if (browser) await browser.close(); }
}

async function scrapePagination(page, maxLimit) {
    let collected = [];
    let pageNum = 1;

    while (collected.length < maxLimit) {
        try { await page.waitForSelector('.list-in .area, .car-list .item', { visible: true, timeout: 3000 }); } catch (e) { break; }

        const currentCars = await page.evaluate(() => {
            const results = [];
            document.querySelectorAll('.list-in .area, .car-list .item').forEach((item) => {
                const q = (sel) => item.querySelector(sel)?.innerText?.trim() || '';
                const name = q('.tit') || q('strong.tit') || q('.car-name');
                const price = q('.price') || q('.pay') || q('.price strong');
                const link = item.querySelector('a')?.href || '';

                const imgEl = item.querySelector('img');
                let image = '';
                if (imgEl) image = imgEl.getAttribute('data-src') || imgEl.src;
                if (image && image.startsWith('//')) image = 'https:' + image;
                if (!image || image.includes('noimage')) image = '';

                const text = item.innerText;
                let year = '', mileage = '', fuel = '';
                const yearMatch = text.match(/(\d{2,4})[\/.](\\d{1,2})/);
                if (yearMatch) year = '20' + yearMatch[1].slice(-2) + '-' + yearMatch[2].padStart(2, '0');
                const mileMatch = text.match(/([\d,]+|\d+만\d*)\s*km/);
                if (mileMatch) mileage = mileMatch[0];

                if (text.includes('가솔린')) fuel = 'Gasoline';
                else if (text.includes('디젤')) fuel = 'Diesel';
                else if (text.includes('하이브리드')) fuel = 'Hybrid';
                else if (text.includes('전기')) fuel = 'Electric';

                if (name && link) results.push({ name, price, year, mileage, fuel, image, link });
            });
            return results;
        });

        if (currentCars.length === 0) break;

        // Deduplicate locally within this batch fetch (though unlikely on one page)
        // just add to collected
        for (const car of currentCars) {
            if (collected.length >= maxLimit) break;
            // Avoid duplicates in collected if page logic overlaps (unlikely but safe)
            if (!collected.some(c => c.link === car.link)) collected.push(car);
        }

        if (collected.length >= maxLimit) break;

        // Next Page
        pageNum++;
        // console.log(`      ... 페이지 ${pageNum} 로딩 중 (${collected.length}/${maxLimit})`);

        const success = await page.evaluate((n) => {
            if (typeof app !== 'undefined' && app.setPage) {
                app.setPage(n);
                return true;
            }
            return false;
        }, pageNum);

        if (!success) {
            console.log('      ⚠️ 페이지 이동 불가 (End or Error)');
            break;
        }

        // Wait for list reload (Simple delay, or check for spinner)
        await new Promise(r => setTimeout(r, 1500));
    }
    return collected;
}

async function scrapeDetail(browser, url) {
    const page = await browser.newPage();
    const data = { images: [], details: {}, options: [] };
    try {
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });

        // SMART WAIT: If Robot check, wait for redirect
        let currentTitle = await page.title();
        if (currentTitle.includes('로봇')) {
            console.log('      ⏳ [대기] 로봇 화면 감지. 리다이렉트 대기 중...');
            for (let k = 0; k < 15; k++) { // Max 30s
                await new Promise(r => setTimeout(r, 2000));
                currentTitle = await page.title();
                if (!currentTitle.includes('로봇')) {
                    console.log('      ✅ 화면 전환 완료!');
                    break;
                }
            }
        }

        const html = await page.content();

        // 1. Images
        const jsonLdImages = await page.evaluate(() => {
            try { return JSON.parse(document.querySelector('script[type="application/ld+json"]').innerText).image; } catch (e) { }
            return [];
        });
        data.images = jsonLdImages.length ? jsonLdImages : await page.evaluate(() => Array.from(document.querySelectorAll('.car-img-list img, .slide-view img, .gallery-list img')).map(i => i.getAttribute('data-src') || i.src).slice(0, 20));

        // 2. Options (New)
        data.options = await page.evaluate(() => {
            const opts = [];
            // Common selectors for options
            const selectors = ['.option-list li', '.car-option li', '.option_list li', 'dl.option dd', '.opt_list li'];
            selectors.forEach(sel => {
                if (opts.length > 0) return;
                const items = document.querySelectorAll(sel);
                items.forEach(item => {
                    const text = item.innerText.trim();
                    if (text) opts.push(text);
                });
            });
            return opts;
        });

        // 3. Specs
        const info = {};
        try {
            const desc = (html.match(/<meta property="og:description" content="([^"]+)"/) || html.match(/<meta name="description" content="([^"]+)"/) || [])[1] || '';
            const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || '';

            if (title.includes('로봇')) {
                console.log('      ⚠️ [주의] 로봇 페이지가 여전히 감지됨 (데이터 누락 가능성)');
            }

            if (desc.match(/\((.*?)\)/)) info.regId = desc.match(/\((.*?)\)/)[1];
            info.trim = title.split('·')[0].trim();

            // ROW-BASED TABLE EXTRACTION
            const tableData = await page.evaluate(() => {
                const tInfo = {};
                const rows = document.querySelectorAll('tr');
                rows.forEach(row => {
                    const cells = row.children;
                    for (let i = 0; i < cells.length - 1; i++) {
                        const key = cells[i].innerText?.trim() || '';
                        const val = cells[i + 1]?.innerText?.trim() || '';

                        if (!key || !val) continue;

                        if (key.includes('연료') || key.includes('유종')) {
                            if (val.includes('하이브리드')) tInfo.fuel = 'Hybrid';
                            else if (val.includes('가솔린')) tInfo.fuel = 'Gasoline';
                            else if (val.includes('디젤')) tInfo.fuel = 'Diesel';
                            else if (val.includes('LPG') || val.includes('LPi')) tInfo.fuel = 'LPG';
                            else if (val.includes('전기')) tInfo.fuel = 'Electric';
                            else if (val.length < 20 && !val.includes('미션') && !val.includes('변속기')) tInfo.fuel = val;
                        }
                        if ((key.includes('연식') || key.includes('년식')) && !tInfo.year) {
                            // Handles: 22년 03월(22년형)
                            // Extract extra
                            let extra = '';
                            if (val.includes('(')) {
                                let content = val.substring(val.indexOf('(') + 1, val.indexOf(')'));
                                if (content.includes('년형')) {
                                    content = content.replace('년형', ' Model');
                                    content = content.replace(/^(\d{2})\s*Model/, '20$1 Model');
                                }
                                extra = ` (${content})`;
                            }

                            const ym = val.match(/(\d{2,4})\s*년\s*(\d{1,2})\s*월?/);
                            if (ym) {
                                let y = ym[1];
                                if (y.length === 2) y = '20' + y;
                                tInfo.year = `${y}-${ym[2].padStart(2, '0')}${extra}`;
                            } else {
                                tInfo.year = val;
                            }
                        }
                        if ((key.includes('주행') || key.includes('거리')) && !tInfo.mileage) tInfo.mileage = val;
                        if (key.includes('배기량')) tInfo.engine = val;
                        if (key.includes('변속기')) tInfo.transmission = val;
                        if (key.includes('차대번호')) tInfo.vin = val;
                    }
                });
                return tInfo;
            });
            Object.assign(info, tableData);

            // Manual fallback
            if (!info.fuel) {
                if (desc.includes('하이브리드') || title.includes('하이브리드')) info.fuel = 'Hybrid';
                else if (desc.includes('가솔린') || title.includes('가솔린')) info.fuel = 'Gasoline';
                else if (desc.includes('디젤') || title.includes('디젤')) info.fuel = 'Diesel';
            }
        } catch (e) { }
        data.details = info;

    } catch (e) { } finally { await page.close(); }
    return data;
}
main();
