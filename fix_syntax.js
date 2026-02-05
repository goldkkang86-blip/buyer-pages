const fs = require('fs');

// Read the file
let content = fs.readFileSync('crawler.js', 'utf-8');

// Fix the syntax error - the issue is label.includes미션') should be label.includes('미션')
content = content.replace(/label\.includes미션'\)/g, "label.includes('미션')");

// Write back
fs.writeFileSync('crawler.js', content, 'utf-8');

console.log('✅ Fixed syntax error in crawler.js');
