const fs = require('fs');

try {
    const content = fs.readFileSync('brand_models.js', 'utf-8');
    // Extract JSON part
    const start = content.indexOf('{');
    const end = content.lastIndexOf('}');
    const jsonStr = content.substring(start, end + 1);
    const data = JSON.parse(jsonStr);

    console.log('Domestic Brands:', Object.keys(data.domestic));
    console.log('Imported Brands:', Object.keys(data.imported));

    // Check specifics
    console.log('\nSearch for KG/SsangYong:');
    for (const k of Object.keys(data.domestic)) {
        if (k.includes('KG') || k.includes('쌍용')) {
            console.log(`Found: ${k} -> ID: ${data.domestic[k].id}`);
            console.log(`Models:`, data.domestic[k].models.map(m => m.name).slice(0, 5));
        }
    }

} catch (e) {
    console.error(e);
}
