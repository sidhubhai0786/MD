const fs = require('fs');
const path = require('path');
const { initAuthCreds, BufferJSON } = require('@whiskeysockets/baileys');
const { backupSessionToGitHub, deleteSessionFromGitHub } = require('./githubSession');

const SESSIONS_DIR = path.join(__dirname, 'sessions');
const USERS_DIR = path.join(SESSIONS_DIR, 'users');
if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR, { recursive: true });
if (!fs.existsSync(USERS_DIR)) fs.mkdirSync(USERS_DIR, { recursive: true });

const lastBackupTime = new Map();
const BACKUP_INTERVAL_MS = 3600000; // 1 hour

function resolveSessionDir(phone) {
    const flat = path.join(SESSIONS_DIR, phone);
    const nested = path.join(USERS_DIR, phone);
    // Prefer existing path that already has creds
    if (fs.existsSync(path.join(flat, 'creds.json'))) return flat;
    if (fs.existsSync(path.join(nested, 'creds.json'))) return nested;
    // Default: flat sessions/{phone}
    return flat;
}

function migrateLegacySessions() {
    try {
        if (!fs.existsSync(USERS_DIR)) return;
        for (const name of fs.readdirSync(USERS_DIR)) {
            const nestedCreds = path.join(USERS_DIR, name, 'creds.json');
            const flatDir = path.join(SESSIONS_DIR, name);
            const flatCreds = path.join(flatDir, 'creds.json');
            if (fs.existsSync(nestedCreds) && !fs.existsSync(flatCreds)) {
                if (!fs.existsSync(flatDir)) fs.mkdirSync(flatDir, { recursive: true });
                fs.copyFileSync(nestedCreds, flatCreds);
                console.log(`[STORAGE] Migrated session ${name} -> sessions/${name}`);
            }
        }
    } catch (e) {
        console.error('[STORAGE MIGRATE]', e.message);
    }
}

async function initStorage() {
    migrateLegacySessions();
    console.log('[STORAGE] Local + GitHub backup (No MongoDB)');
}

async function makeAuthState(phone) {
    const dir = resolveSessionDir(phone);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const writeData = (data, file) => {
        try {
            fs.writeFileSync(path.join(dir, file), JSON.stringify(data, BufferJSON.replacer, 2));
        } catch (_) {}
    };

    const readData = (file) => {
        try {
            const filePath = path.join(dir, file);
            if (fs.existsSync(filePath)) {
                return JSON.parse(fs.readFileSync(filePath, 'utf-8'), BufferJSON.reviver);
            }
        } catch (_) {
            return null;
        }
        return null;
    };

    const creds = readData('creds.json') || initAuthCreds();

    return {
        state: {
            creds,
            keys: {
                get: (type, ids) => {
                    const data = {};
                    for (const id of ids) {
                        const value = readData(`${type}-${id}.json`);
                        if (value) data[id] = value;
                    }
                    return data;
                },
                set: (data) => {
                    for (const type in data) {
                        for (const id in data[type]) {
                            if (data[type][id]) writeData(data[type][id], `${type}-${id}.json`);
                            else {
                                try {
                                    fs.unlinkSync(path.join(dir, `${type}-${id}.json`));
                                } catch (_) {}
                            }
                        }
                    }
                }
            }
        },
        saveCreds: async () => {
            try {
                writeData(creds, 'creds.json');
                const lastTime = lastBackupTime.get(phone) || 0;
                if (Date.now() - lastTime > BACKUP_INTERVAL_MS) {
                    lastBackupTime.set(phone, Date.now());
                    await backupSessionToGitHub(phone).catch(() => {});
                }
            } catch (_) {}
        }
    };
}

async function clearPhoneAuth(phone) {
    for (const dir of [path.join(SESSIONS_DIR, phone), path.join(USERS_DIR, phone)]) {
        if (fs.existsSync(dir)) {
            try {
                fs.rmSync(dir, { recursive: true, force: true });
            } catch (_) {}
        }
    }
    await deleteSessionFromGitHub(phone).catch(() => {});
}

async function listRegisteredPhones() {
    migrateLegacySessions();
    const phones = new Set();
    if (fs.existsSync(SESSIONS_DIR)) {
        for (const f of fs.readdirSync(SESSIONS_DIR)) {
            if (f === 'users' || f === 'sessions.json') continue;
            if (fs.existsSync(path.join(SESSIONS_DIR, f, 'creds.json'))) phones.add(f);
        }
    }
    if (fs.existsSync(USERS_DIR)) {
        for (const f of fs.readdirSync(USERS_DIR)) {
            if (fs.existsSync(path.join(USERS_DIR, f, 'creds.json'))) phones.add(f);
        }
    }
    // Also from sessions.json index
    try {
        const idxPath = path.join(SESSIONS_DIR, 'sessions.json');
        if (fs.existsSync(idxPath)) {
            const arr = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
            if (Array.isArray(arr)) arr.forEach((n) => phones.add(String(n).replace(/[^0-9]/g, '')));
        }
    } catch (_) {}
    return [...phones].filter((p) => p && p.length >= 7);
}

function settingsPath(phone) {
    const dir = resolveSessionDir(phone);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return path.join(dir, 'settings.json');
}

async function getSetting(phone, key, fallback) {
    try {
        const p = settingsPath(phone);
        if (!fs.existsSync(p)) return fallback;
        const data = JSON.parse(fs.readFileSync(p, 'utf8'));
        return data[key] !== undefined ? data[key] : fallback;
    } catch (_) {
        return fallback;
    }
}

async function setSetting(phone, key, val) {
    try {
        const p = settingsPath(phone);
        let data = {};
        if (fs.existsSync(p)) {
            try {
                data = JSON.parse(fs.readFileSync(p, 'utf8'));
            } catch (_) {
                data = {};
            }
        }
        data[key] = val;
        fs.writeFileSync(p, JSON.stringify(data, null, 2));
        return val;
    } catch (_) {
        return val;
    }
}

async function getAllSettings(phone) {
    try {
        const clean = String(phone || '').replace(/[^0-9]/g, '') || 'default';
        const p = settingsPath(clean);
        if (!fs.existsSync(p)) return {};
        return JSON.parse(fs.readFileSync(p, 'utf8')) || {};
    } catch (_) {
        return {};
    }
}

async function setMultipleSettings(phone, settingsObj) {
    try {
        const clean = String(phone || '').replace(/[^0-9]/g, '');
        if (!clean || clean.length < 7) throw new Error('Invalid phone number');
        if (!settingsObj || typeof settingsObj !== 'object') throw new Error('Settings must be an object');

        const p = settingsPath(clean);
        let data = {};
        if (fs.existsSync(p)) {
            try {
                data = JSON.parse(fs.readFileSync(p, 'utf8')) || {};
            } catch (_) {
                data = {};
            }
        }

        const allowed = [
            'bot_name', 'owner_name', 'owner_number',
            'menu_image', 'connect_image', 'button_menu',
            'welcome_msg', 'goodbye_msg', 'menu_footer',
            'antilink', 'antibot', 'onlyadmin', 'autoread', 'autotyping', 'mode'
        ];

        for (const key of allowed) {
            if (Object.prototype.hasOwnProperty.call(settingsObj, key)) {
                let val = settingsObj[key];
                if (key === 'owner_number') val = String(val || '').replace(/[^0-9]/g, '');
                if (typeof val === 'string') val = val.trim();
                data[key] = val;
            }
        }

        fs.writeFileSync(p, JSON.stringify(data, null, 2));
        return data;
    } catch (e) {
        throw e;
    }
}

async function closeStorage() {}

module.exports = {
    initStorage,
    makeAuthState,
    listRegisteredPhones,
    clearPhoneAuth,
    getSetting,
    setSetting,
    getAllSettings,
    setMultipleSettings,
    closeStorage,
    SESSIONS_DIR
};
