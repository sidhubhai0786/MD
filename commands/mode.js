const { getSetting, setSetting } = require('../mongoStore');
const pendingModePrompts = new Map();
const modeCache = new Map();
const MODE_CACHE_MS = Math.max(1000, Number(process.env.MODE_CACHE_MS || 10000));

async function getBotMode(phone) {
    const cached = modeCache.get(phone);
    if (cached && cached.expiresAt > Date.now()) return cached.mode;
    const mode = await getSetting(phone, 'mode', 'public');
    const normalized = mode === 'private' ? 'private' : 'public';
    modeCache.set(phone, { mode: normalized, expiresAt: Date.now() + MODE_CACHE_MS });
    return normalized;
}

async function setBotMode(phone, mode) {
    if (!['private', 'public'].includes(mode)) throw new Error('Invalid bot mode');
    await setSetting(phone, 'mode', mode);
    modeCache.set(phone, { mode, expiresAt: Date.now() + MODE_CACHE_MS });
    return mode;
}

module.exports = {
    name: 'mode',
    aliases: ['botmode', 'setmode'],
    category: 'OWNER',
    description: 'Set bot mode (public/private) - Owner only',
    pendingModePrompts,
    getBotMode,
    setBotMode,

    async execute({ sock, msg, from, isOwner, args }) {
        if (!isOwner) {
            await sock.sendMessage(from, { text: '❌ *ᴏᴡɴᴇʀ ᴏɴʟʏ*' }, { quoted: msg });
            return;
        }
        const phone = (sock.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
        const current = await getBotMode(phone);
        if (args[0]) {
            const choice = args[0].toLowerCase();
            if (choice === 'public' || choice === '1') {
                await setBotMode(phone, 'public');
                await sock.sendMessage(from, { text: '✅ *ᴍᴏᴅᴇ:* PUBLIC' }, { quoted: msg });
                return;
            }
            if (choice === 'private' || choice === '2') {
                await setBotMode(phone, 'private');
                await sock.sendMessage(from, { text: '✅ *ᴍᴏᴅᴇ:* PRIVATE' }, { quoted: msg });
                return;
            }
        }
        await sock.sendMessage(from, {
            text: `┌── *ʙᴏᴛ ᴍᴏᴅᴇ*\n│ *ᴄᴜʀʀᴇɴᴛ:* ${current.toUpperCase()}\n│\n│ 1. public\n│ 2. private\n└ *ᴜꜱᴇ:* .mode public / .mode private`
        }, { quoted: msg });
    }
};
