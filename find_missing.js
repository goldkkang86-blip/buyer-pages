const fs = require('fs');

try {
    // Read data.js (handle variable assignment)
    let content = fs.readFileSync('data.js', 'utf-8');
    content = content.replace('const CAR_DATA =', '');
    content = content.replace(/;\s*$/, '');

    const cars = JSON.parse(content);

    const missing = cars.filter(c => !c.fuel || c.fuel === 'Unknown' || c.fuel === '미션' || !c.year);

    console.log(`Total Cars: ${cars.length}`);
    console.log(`Missing Data: ${missing.length}`);

    missing.forEach(c => {
        console.log(`\nName: ${c.name}`);
        console.log(`Link: ${c.link}`);
        console.log(`Fuel: ${c.fuel}`);
        console.log(`Year: ${c.year}`);
    });

} catch (e) {
    console.error(e);
}
