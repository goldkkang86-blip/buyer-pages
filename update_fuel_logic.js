const fs = require('fs');

let content = fs.readFileSync('crawler.js', 'utf-8');

// Find and replace the fuel detection section
const oldPattern = `            // 2. Fuel (Keyword Search)
            if (desc.includes('가솔린')) info.fuel = 'Gasoline';
            else if (desc.includes('디젤')) info.fuel = 'Diesel';
            else if (desc.includes('LPG') || desc.includes('LPi')) info.fuel = 'LPG';
            else if (desc.includes('하이브리드')) info.fuel = 'Hybrid';
            else if (desc.includes('전기')) info.fuel = 'Electric';
            
            console.log(\`      ⛽ [Meta] Fuel detected: \${info.fuel || 'None'}\`);`;

const newPattern = `            const titleMatch = html.match(/<title>([^<]+)<\\/title>/);
            const title = titleMatch ? titleMatch[1] : '';

            // 2. Fuel Detection (IMPROVED: Hybrid Priority + Title Fallback)
            // Priority 1: Check for Hybrid FIRST (even if "가솔린" also exists)
            if (desc.includes('하이브리드') || title.includes('하이브리드')) {
                info.fuel = 'Hybrid';
            }
            // Priority 2: Other fuel types from meta
            else if (desc.includes('가솔린')) info.fuel = 'Gasoline';
            else if (desc.includes('디젤')) info.fuel = 'Diesel';
            else if (desc.includes('LPG') || desc.includes('LPi')) info.fuel = 'LPG';
            else if (desc.includes('전기')) info.fuel = 'Electric';
            
            // Priority 3: Fallback to title if meta didn't have fuel info
            if (!info.fuel && title) {
                if (title.includes('가솔린')) info.fuel = 'Gasoline';
                else if (title.includes('디젤')) info.fuel = 'Diesel';
                else if (title.includes('LPG') || title.includes('LPi')) info.fuel = 'LPG';
                else if (title.includes('전기')) info.fuel = 'Electric';
            }
            
            console.log(\`      ⛽ [Meta] Fuel detected: \${info.fuel || 'None'} (Title: \${title.substring(0, 30)}...)\`);`;

content = content.replace(oldPattern, newPattern);

fs.writeFileSync('crawler.js', content, 'utf-8');
console.log('✅ Updated fuel detection logic with Hybrid priority and title fallback');
