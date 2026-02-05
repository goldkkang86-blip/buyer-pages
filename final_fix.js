const fs = require('fs');

let content = fs.readFileSync('crawler.js', 'utf-8');

// 전체 scrapeDetail 함수의 스펙 추출 부분을 교체
const oldSection = /\/\/ 3\. Get Specs from RAW HTML[\s\S]*?data\.details = specs;/;

const newSection = `// 3. Get Specs from RAW HTML + TABLE
        const info = {};
        
        try {
            // A. Extract from meta tags (for RegID, basic info)
            const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
            const ogDescMatch = html.match(/<meta property="og:description" content="([^"]+)"/);
            const titleMatch = html.match(/<title>([^<]+)<\\/title>/);
            
            const desc = ogDescMatch ? ogDescMatch[1] : (descMatch ? descMatch[1] : '');
            const title = titleMatch ? titleMatch[1] : '';
            
            console.log(\`      📝 [Meta] Description: "\${desc.substring(0, 60)}..."\`);
            console.log(\`      📝 [Title]: "\${title.substring(0, 60)}..."\`);

            // RegID from meta
            const regMatch = desc.match(/\\((.*?)\\)/);
            if (regMatch) info.regId = regMatch[1];

            // B. Extract from fixed format TABLE (우선순위!)
            const tableData = await page.evaluate(() => {
                const tInfo = {};
                
                // Find all table rows
                const tables = document.querySelectorAll('table');
                tables.forEach(table => {
                    const rows = table.querySelectorAll('tr');
                    rows.forEach(row => {
                        const cells = row.querySelectorAll('th, td');
                        for (let i = 0; i < cells.length - 1; i++) {
                            const key = cells[i].innerText?.trim();
                            const val = cells[i + 1].innerText?.trim();
                            
                            if (!key || !val) continue;
                            
                            // 연료 (최우선!)
                            if (key.includes('연료') || key.includes('유종')) {
                                if (val.includes('하이브리드')) tInfo.fuel = 'Hybrid';
                                else if (val.includes('가솔린')) tInfo.fuel = 'Gasoline';
                                else if (val.includes('디젤')) tInfo.fuel = 'Diesel';
                                else if (val.includes('LPG') || val.includes('LPi')) tInfo.fuel = 'LPG';
                                else if (val.includes('전기')) tInfo.fuel = 'Electric';
                                else tInfo.fuel = val; // 그대로 저장
                            }
                            // 연식
                            if (key.includes('연식') || key.includes('제조')) tInfo.year = val;
                            // 주행거리
                            if (key.includes('주행') || key.includes('거리')) tInfo.mileage = val;
                            // 차대번호
                            if (key.includes('차대번호') || key.includes('VIN')) tInfo.vin = val;
                            // 배기량
                            if (key.includes('배기량') || key.includes('cc')) tInfo.engine = val;
                            // 변속기
                            if (key.includes('변속기') || key.includes('미션')) {
                                if (val.length < 10) tInfo.trans = val;
                            }
                            // 색상
                            if (key.includes('색상')) tInfo.color = val;
                            // 압류
                            if (key.includes('압류')) tInfo.history = val;
                        }
                    });
                });
                
                return tInfo;
            });
            
            // Merge table data (우선순위: 테이블 > 메타)
            Object.assign(info, tableData);
            
            // C. Fallback: Fuel from meta/title if not in table
            if (!info.fuel) {
                // Priority: Hybrid first!
                if (desc.includes('하이브리드') || title.includes('하이브리드')) {
                    info.fuel = 'Hybrid';
                } else if (desc.includes('가솔린') || title.includes('가솔린')) {
                    info.fuel = 'Gasoline';
                } else if (desc.includes('디젤') || title.includes('디젤')) {
                    info.fuel = 'Diesel';
                } else if (desc.includes('LPG') || desc.includes('LPi')) {
                    info.fuel = 'LPG';
                } else if (desc.includes('전기') || title.includes('전기')) {
                    info.fuel = 'Electric';
                }
            }
            
            console.log(\`      ⛽ [FINAL] Fuel: \${info.fuel || 'None'}\`);
            
            // D. Defaults
            if (!info.trans) info.trans = 'Automatic';
            if (!info.trim && info.regId) {
                info.trim = title.split('·')[0].trim();
            }
        } catch(e) { 
            console.log('      ❌ [Extraction Error]:', e.message); 
        }
        
        data.details = info;`;

content = content.replace(oldSection, newSection);

fs.writeFileSync('crawler.js', content, 'utf-8');
console.log('✅ Updated crawler with TABLE-BASED extraction + Hybrid priority');
