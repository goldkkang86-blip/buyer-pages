// Simple HTML parser test
const fs = require('fs');

const html = fs.readFileSync('detail_dump.html', 'utf-8');

// Method 1: Regex search for meta description
const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
const ogDescMatch = html.match(/<meta property="og:description" content="([^"]+)"/);
const titleMatch = html.match(/<title>([^<]+)<\/title>/);

console.log('=== REGEX EXTRACTION FROM detail_dump.html ===\n');
console.log('Title:', titleMatch ? titleMatch[1] : 'NOT FOUND');
console.log('\nStandard Description:', descMatch ? descMatch[1] : 'NOT FOUND');
console.log('\nOG Description:', ogDescMatch ? ogDescMatch[1] : 'NOT FOUND');

if (ogDescMatch) {
    const desc = ogDescMatch[1];
    console.log('\n=== FUEL DETECTION TEST ===');
    console.log('Full OG Description:', desc);
    console.log('Contains 가솔린?', desc.includes('가솔린'));
    console.log('Contains 디젤?', desc.includes('디젤'));
    console.log('Contains LPG?', desc.includes('LPG'));

    // Test the exact same logic as crawler
    let fuel = '';
    if (desc.includes('가솔린')) fuel = 'Gasoline';
    else if (desc.includes('디젤')) fuel = 'Diesel';
    else if (desc.includes('LPG') || desc.includes('LPi')) fuel = 'LPG';
    else if (desc.includes('하이브리드')) fuel = 'Hybrid';
    else if (desc.includes('전기')) fuel = 'Electric';

    console.log('\nExtracted Fuel Type:', fuel || 'NULL');
}
