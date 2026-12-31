const fs = require('fs');
const express = require('express');
const path = require('path');
const crypto = require('crypto');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
        if (match && !Object.prototype.hasOwnProperty.call(process.env, match[1])) {
            process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
        }
    }
}

const { sanitizeNumber, startSession, getSessionStatus, restoreSavedSessions } = require('./pairSystem');
const { listRegisteredPhones, getAllSettings, setMultipleSettings } = require('./mongoStore');
const { loadCommands } = require('./commandHandler');
const config = require('./config');

// Persistent account/session ownership store. Passwords are scrypt-hashed; browser tokens are random and HttpOnly.
const PRIVATE_DIR = path.join(__dirname, 'private-data');
const ACCOUNT_FILE = path.join(PRIVATE_DIR, 'accounts.json');
fs.mkdirSync(PRIVATE_DIR, { recursive: true, mode: 0o700 });
function readAccounts() { try { return JSON.parse(fs.readFileSync(ACCOUNT_FILE, 'utf8')); } catch (_) { return { users: [], phoneOwners: {} }; } }
function writeAccounts(db) { fs.writeFileSync(ACCOUNT_FILE, JSON.stringify(db, null, 2), { mode: 0o600 }); }
function safeUser(u) { return u ? { id: u.id, email: u.email, createdAt: u.createdAt } : null; }
function makePassword(password, salt = crypto.randomBytes(16).toString('hex')) { return new Promise((resolve, reject) => crypto.scrypt(String(password), salt, 64, (e, key) => e ? reject(e) : resolve({ salt, hash: key.toString('hex') }))); }
function verifyPassword(password, record) { return new Promise((resolve, reject) => crypto.scrypt(String(password), record.salt, 64, (e, key) => e ? reject(e) : resolve(crypto.timingSafeEqual(key, Buffer.from(record.hash, 'hex'))))); }
function setAuthCookie(res, token) { res.cookie('axmd_session', token, { httpOnly: true, sameSite: 'strict', secure: process.env.COOKIE_SECURE === 'true', maxAge: 7 * 24 * 60 * 60 * 1000, path: '/' }); }
function authMiddleware(req, res, next) { const token = req.cookies?.axmd_session; if (!token) return res.status(401).json({ status:false, message:'Please login first' }); const db = readAccounts(); const user = db.users.find(x => (x.tokens || []).includes(token)); if (!user) return res.status(401).json({ status:false, message:'Session expired. Please login again.' }); req.user = user; req.accountDb = db; next(); }
function requirePhoneOwner(req, res, phone) { const owner = req.accountDb.phoneOwners[phone]; if (owner && owner !== req.user.id) { res.status(403).json({ status:false, message:'This WhatsApp number belongs to another account' }); return false; } if (!owner) { res.status(404).json({ status:false, message:'This number is not linked to your account yet' }); return false; } return true; }

const app = express();
const cookieParser = require('cookie-parser');
const PORT = Number(process.env.PORT || process.env.SERVER_PORT || 20032);
const HOST_IP = process.env.HOST_IP || '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(express.static(PUBLIC_DIR));

app.post('/api/auth/signup', async (req, res) => {
    try { const email = String(req.body?.email || '').trim().toLowerCase(); const password = String(req.body?.password || '');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({status:false,message:'Enter a valid email address'});
        if (password.length < 8 || password.length > 128) return res.status(400).json({status:false,message:'Password must be 8–128 characters'});
        const db = readAccounts(); if (db.users.some(u => u.email === email)) return res.status(409).json({status:false,message:'Account already exists. Please login.'});
        const pass = await makePassword(password); const user = { id: crypto.randomUUID(), email, password: pass, createdAt: new Date().toISOString(), tokens: [] };
        const token = crypto.randomBytes(32).toString('hex'); user.tokens.push(token); db.users.push(user); writeAccounts(db); setAuthCookie(res, token); res.json({status:true,user:safeUser(user)});
    } catch(e) { res.status(500).json({status:false,message:'Could not create account'}); }
});
app.post('/api/auth/login', async (req, res) => {
    try { const email = String(req.body?.email || '').trim().toLowerCase(); const db = readAccounts(); const user = db.users.find(u => u.email === email);
        if (!user || !(await verifyPassword(String(req.body?.password || ''), user.password))) return res.status(401).json({status:false,message:'Incorrect email or password'});
        const token = crypto.randomBytes(32).toString('hex'); user.tokens = (user.tokens || []).slice(-4); user.tokens.push(token); writeAccounts(db); setAuthCookie(res, token); res.json({status:true,user:safeUser(user)});
    } catch(e) { res.status(500).json({status:false,message:'Could not login'}); }
});
app.get('/api/auth/me', authMiddleware, (req,res) => res.json({status:true,user:safeUser(req.user)}));
app.post('/api/auth/logout', authMiddleware, (req,res) => { req.user.tokens = (req.user.tokens || []).filter(t => t !== req.cookies.axmd_session); writeAccounts(req.accountDb); res.clearCookie('axmd_session',{path:'/'}); res.json({status:true}); });
app.use('/api', (req,res,next) => { if (['/auth/signup','/auth/login','/auth/me','/auth/logout','/health'].includes(req.path)) return next(); return authMiddleware(req,res,next); });

function defaultSettings() {
    return {
        bot_name: config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓',
        owner_name: config.DEV_NAME || '𝗔𝗠𝗔𝗡 𝗨𝗟𝗟𝗔𝗛',
        owner_number: String(config.OWNER_NUMBER || '').replace(/[^0-9]/g, ''),
        menu_image: config.MENU_IMAGE || '',
        connect_image: '',
        button_menu: 'on',
        welcome_msg: 'Welcome @user to the group! 🎉',
        goodbye_msg: 'Goodbye @user! 👋',
        menu_footer: '',
        antilink: 'off',
        antibot: 'off',
        onlyadmin: 'off',
        autoread: 'off',
        autotyping: 'off',
        mode: 'public'
    };
}

app.post('/api/pair', async (req, res) => {
    try {
        const { number, settings } = req.body || {};
        const cleanPhone = sanitizeNumber(number);
        if (!cleanPhone || cleanPhone.length < 7) {
            return res.status(400).json({ status: false, message: 'Valid WhatsApp number required' });
        }

        const existingOwner = req.accountDb.phoneOwners[cleanPhone];
        if (existingOwner && existingOwner !== req.user.id) return res.status(403).json({status:false,message:'This WhatsApp number is already linked to another account'});
        const knownPhones = await listRegisteredPhones();
        const alreadyLinked = knownPhones.includes(cleanPhone);
        const previousSettings = await getAllSettings(cleanPhone);
        if (alreadyLinked && !existingOwner) return res.status(409).json({status:false,message:'This is a legacy session not assigned to an account. Ask the server administrator to migrate it securely.'});
        req.accountDb.phoneOwners[cleanPhone] = req.user.id; writeAccounts(req.accountDb);

        // Apply customise settings (if sent) before pairing
        if (settings && typeof settings === 'object') {
            try {
                await setMultipleSettings(cleanPhone, settings);
            } catch (e) {
                console.error('[PAIR SETTINGS]', e.message);
            }
        }

        await startSession(number, !alreadyLinked);
        // Fresh pairing clears the auth directory, so restore the per-number settings afterwards.
        await setMultipleSettings(cleanPhone, { ...previousSettings, ...(settings && typeof settings === 'object' ? settings : {}) });
        let current = getSessionStatus(cleanPhone);
        for (let i = 0; i < 20 && current && (!current.code && current.status !== 'error' && current.status !== 'connected'); i++) {
            await new Promise((r) => setTimeout(r, 500));
            current = getSessionStatus(cleanPhone);
        }

        const savedSettings = await getAllSettings(cleanPhone);
        res.json({
            status: true,
            developer: '𝗔𝗠𝗔𝗡 𝗨𝗟𝗟𝗔𝗛',
            bot: '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓',
            data: current,
            settings: { ...defaultSettings(), ...savedSettings }
        });
    } catch (err) {
        res.status(400).json({ status: false, message: err.message });
    }
});

app.get('/api/status/:phone', (req, res) => {
    const phone = sanitizeNumber(req.params.phone); if (!requirePhoneOwner(req,res,phone)) return;
    res.json({ status: true, data: getSessionStatus(req.params.phone) });
});

// ── CUSTOMISE API ──────────────────────────────────────────────────
// GET /api/settings/:phone
app.get('/api/settings/:phone', async (req, res) => {
    try {
        const phone = sanitizeNumber(req.params.phone);
        if (!phone || phone.length < 7) {
            return res.status(400).json({ status: false, message: 'Invalid phone number' });
        }
        if (!requirePhoneOwner(req, res, phone)) return;
        const saved = await getAllSettings(phone);
        res.json({
            status: true,
            phone,
            settings: { ...defaultSettings(), ...saved }
        });
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
});

// POST /api/settings  { number, settings: { ... } }
app.post('/api/settings', async (req, res) => {
    try {
        const body = req.body || {};
        const phone = sanitizeNumber(body.number || body.phone);
        if (!phone || phone.length < 7) {
            return res.status(400).json({ status: false, message: 'Valid number required (with country code)' });
        }
        if (req.accountDb.phoneOwners[phone] && req.accountDb.phoneOwners[phone] !== req.user.id) return res.status(403).json({status:false,message:'Number belongs to another account'});
        if (!req.accountDb.phoneOwners[phone] && (await listRegisteredPhones()).includes(phone)) return res.status(409).json({status:false,message:'Legacy session requires administrator migration before it can be claimed'});
        req.accountDb.phoneOwners[phone] = req.user.id; writeAccounts(req.accountDb);
        let incoming = body.settings && typeof body.settings === 'object' ? { ...body.settings } : { ...body };
        delete incoming.number;
        delete incoming.phone;
        delete incoming.status;

        const data = await setMultipleSettings(phone, incoming);
        res.json({
            status: true,
            message: 'Settings saved. Changes are read by the connected bot automatically; no re-pair is needed.',
            phone,
            settings: { ...defaultSettings(), ...data }
        });
    } catch (err) {
        res.status(400).json({ status: false, message: err.message });
    }
});

// PUT /api/settings/:phone
app.put('/api/settings/:phone', async (req, res) => {
    try {
        const phone = sanitizeNumber(req.params.phone);
        if (!phone || phone.length < 7) {
            return res.status(400).json({ status: false, message: 'Invalid phone number' });
        }
        if (!requirePhoneOwner(req, res, phone)) return;
        const incoming = req.body?.settings && typeof req.body.settings === 'object'
            ? req.body.settings
            : (req.body || {});
        const data = await setMultipleSettings(phone, incoming);
        res.json({
            status: true,
            message: 'Settings updated',
            phone,
            settings: { ...defaultSettings(), ...data }
        });
    } catch (err) {
        res.status(400).json({ status: false, message: err.message });
    }
});

app.get('/api/settings-defaults', (req, res) => {
    res.json({ status: true, settings: defaultSettings() });
});

app.get('/api/commands', (req, res) => {
    const commands = loadCommands();
    const list = Array.from(commands.values()).map((c) => ({
        name: c.name,
        aliases: c.aliases,
        category: c.category,
        description: c.description
    }));
    res.json({ status: true, count: list.length, commands: list });
});

app.get('/api/sessions', async (req, res) => {
    try {
        const phones = (await listRegisteredPhones()).filter(phone => req.accountDb.phoneOwners[phone] === req.user.id);
        const sessions = await Promise.all(phones.map(async (phone) => {
            const s = await getAllSettings(phone);
            return {
                phone,
                registered: true,
                status: getSessionStatus(phone).status,
                bot_name: s.bot_name || config.BOT_NAME,
                owner_name: s.owner_name || config.DEV_NAME
            };
        }));
        res.json({ status: true, storage: 'GitHub + Local', count: sessions.length, sessions });
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: true, bot: '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓', uptime: process.uptime() });
});

async function startServer() {
    app.listen(PORT, '0.0.0.0', async () => {
        console.log('\n============================');
        console.log('⚡ 𝗔𝙼𝙰𝙽 𝗠𝙸𝙽𝙸 𝗕𝙾𝚃 𝗜𝚂 𝗢𝙽𝙻𝙸𝙽𝙴');
        console.log('🗄️  Storage            : GitHub + Local (No MongoDB)');
        console.log(`🔗 Dashboard           : http://${HOST_IP}:${PORT}/index.html`);
        console.log('🧩 Settings API        : GET/POST /api/settings');
        console.log('============================\n');
        try {
            await restoreSavedSessions();
        } catch (err) {
            console.error('[SESSION RESTORE]', err.message);
        }
    });
}

process.on('uncaughtException', (err) => {
    console.error('[UNCAUGHT]', err.message);
});
process.on('unhandledRejection', (reason) => {
    console.error('[UNHANDLED]', reason && reason.message ? reason.message : reason);
});
process.on('SIGINT', () => {
    console.log('[EXIT] SIGINT');
    process.exit(0);
});
process.on('SIGTERM', () => {
    console.log('[EXIT] SIGTERM');
    process.exit(0);
});

startServer();
