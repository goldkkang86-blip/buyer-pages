const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const translate = require('google-translate-api-x');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const SETTINGS_FILE = 'settings.json';

// Initialize Settings with Default Password
if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ exchangeRate: 1400, password: '1234' }));
} else {
    try {
        const current = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
        if (!current.password) {
            current.password = '1234';
            fs.writeFileSync(SETTINGS_FILE, JSON.stringify(current, null, 2));
        }
    } catch (e) {
        fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ exchangeRate: 1400, password: '1234' }));
    }
}

// Login API
app.post('/api/login', (req, res) => {
    console.log('Login attempt body:', req.body);
    const { password } = req.body;
    try {
        const settingsContent = fs.readFileSync(SETTINGS_FILE, 'utf-8');
        console.log('Settings read:', settingsContent);
        const settings = JSON.parse(settingsContent);

        if (password === settings.password) {
            console.log('Login success');
            res.json({ success: true });
        } else {
            console.log('Login failed: password mismatch');
            res.status(401).json({ success: false });
        }
    } catch (e) {
        console.error('Login Endpoint Error:', e);
        res.status(500).json({ error: 'Server error', details: e.message });
    }
});

// Translation API
app.post('/api/translate', async (req, res) => {
    try {
        const { text, targetLang = 'en' } = req.body;
        if (!text) return res.status(400).json({ error: 'No text provided' });

        if (Array.isArray(text)) {
            const results = await translate(text, { to: targetLang });
            const translatedTexts = results.map(r => r.text);
            res.json({ translated: translatedTexts });
        } else {
            const result = await translate(text, { to: targetLang });
            res.json({ translated: result.text });
        }
    } catch (e) {
        console.error('Translation Error:', e);
        res.status(500).json({ error: e.message });
    }
});

// API to run the crawler
app.post('/api/run-crawler', (req, res) => {
    const { makers, models } = req.body;

    console.log(`🚀 크롤링 요청 수신: 제조사(${makers}), 모델(${models})`);

    // Reset/Truncate log file on new run
    fs.writeFileSync('crawler.log', `[${new Date().toISOString()}] Started...\n`);

    const args = ['crawler.js'];
    if (makers) args.push(makers);
    if (models) args.push(models);

    const crawler = spawn('node', args, {
        cwd: __dirname,
        shell: true
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    crawler.stdout.on('data', (data) => {
        res.write(data);
        process.stdout.write(data);
        fs.appendFileSync('crawler.log', data); // Append to log
    });

    crawler.stderr.on('data', (data) => {
        res.write(`Error: ${data}`);
        console.error(`stderr: ${data}`);
        fs.appendFileSync('crawler.log', `Error: ${data}`); // Append to log
    });

    crawler.on('close', (code) => {
        res.write(`\n--- 크롤링이 종료되었습니다 (Exit Code: ${code}) ---\n`);
        fs.appendFileSync('crawler.log', `\n--- Exit Code: ${code} ---\n`);
        res.end();
    });
});

// Logs API
app.get('/api/logs', (req, res) => {
    if (fs.existsSync('crawler.log')) {
        res.json({ logs: fs.readFileSync('crawler.log', 'utf-8') });
    } else {
        res.json({ logs: '로그 파일이 없습니다.' });
    }
});

// Settings API
app.get('/api/settings', (req, res) => {
    try {
        if (fs.existsSync('settings.json')) {
            const data = fs.readFileSync('settings.json', 'utf8');
            res.json(JSON.parse(data));
        } else {
            res.json({ exchangeRate: 1400 });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/settings', (req, res) => {
    try {
        const newSettings = req.body;

        // Read existing to preserve other fields (like password)
        let currentSettings = {};
        if (fs.existsSync(SETTINGS_FILE)) {
            currentSettings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
        }

        // Merge
        const merged = { ...currentSettings, ...newSettings };

        fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.listen(PORT, () => {
    console.log(`✅ 관리자 서버가 실행 중입니다: http://localhost:${PORT}/admin.html`);
});
