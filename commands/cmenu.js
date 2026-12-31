const { FOOTER_TEXT } = require('../style');
// commands/cmenu.js
// Swipe-able carousel menu (cards) with tappable command buttons + pagination.
// Sirf aapki existing categories use hoti hain (CORE, GENERAL, OWNER).
//
//   .cmenu              -> page 1 (info card + category cards)
//   .cmenu 2            -> page 2
//   .cmenu <category>   -> us category ke commands
//
// Agar carousel fail ho jaye to new-box-style text fallback bhejta hai.

const fs = require('fs');
const path = require('path');
const config = require('../config');

let DEFAULT_BOT_NAME = config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓';
let DEFAULT_DEV_NAME = config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕';
let DEFAULT_OWNER_NUMBER = String(config.OWNER_NUMBER || '923018787786').replace(/[^0-9]/g, '');
const CHANNEL_URL = 'https://whatsapp.com/channel/0029VbC8zDPGZNCocXFHDn2z';
const PREFIX = '.';
const { getSetting } = require('../mongoStore');

async function resolveBrand(sock) {
    const phone = (sock?.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
    const baseBot = config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓';
    const baseDev = config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕';
    const baseOwner = String(config.OWNER_NUMBER || '923018787786').replace(/[^0-9]/g, '');
    const botName = await getSetting(phone, 'bot_name', baseBot);
    const ownerName = await getSetting(phone, 'owner_name', baseDev);
    const ownerNumber = String(await getSetting(phone, 'owner_number', baseOwner) || baseOwner).replace(/[^0-9]/g, '');
    // Apply for this request so all builders pick them up
    DEFAULT_BOT_NAME = botName || baseBot;
    DEFAULT_DEV_NAME = ownerName || baseDev;
    DEFAULT_OWNER_NUMBER = ownerNumber || baseOwner;
    return { phone, botName: DEFAULT_BOT_NAME, ownerName: DEFAULT_DEV_NAME, ownerNumber: DEFAULT_OWNER_NUMBER };
}


const CMDS_PER_CARD = 6;
const CARDS_PER_PAGE = 8;

// ── Sirf aapki files ki categories ke icons ──────────────────────
// CORE  -> menu (built-in)
// GENERAL -> alive.js, owner.js, ping.js
// OWNER -> mode.js, restart.js
const ICON_HINTS = {
    core: '⚡',
    general: '🏠',
    owner: '👑'
};
const DEFAULT_ICON = '📌';

function iconFor(cat) {
    return ICON_HINTS[String(cat).toLowerCase()] || DEFAULT_ICON;
}

function toSmallCaps(str) {
    const MAP = { a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ꜰ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'ꜱ',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ' };
    return String(str || '').toLowerCase().split('').map(ch => MAP[ch] || ch).join('');
}

function uptimeText() {
    let s = Math.floor(process.uptime());
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    s = s % 60;
    return `${d ? d + 'd ' : ''}${h}h ${m}m ${s}s`;
}

function timeText() {
    return new Intl.DateTimeFormat('en-PK', {
        timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit'
    }).format(new Date());
}

// ── Same box design jo .menu mein hai ────────────────────────────
function buildMenuBox(total, botName, ownerName) {
    return (
        `┌── ${botName || DEFAULT_BOT_NAME}\n` +
        `│ 👑 ᴏᴡɴᴇʀ: ${ownerName || DEFAULT_DEV_NAME}\n` +
        `│ ⏰ ᴛɪᴍᴇ: ${timeText()} (PKT)\n` +
        `│ ⏳ ᴜᴘᴛɪᴍᴇ: ${uptimeText()}\n` +
        `│ 📊 ᴄᴍᴅꜱ: ${total}\n` +
        `│ 🔧 ᴘʀᴇꜰɪx: ${PREFIX}\n` +
        `└──────────────`
    );
}

// ── Category group (same logic as .menu) ─────────────────────────
function groupFromCommandsMap(commandsMap) {
    const grouped = {};
    const seen = new Set();
    let total = 0;
    for (const cmd of commandsMap.values()) {
        const cat = String(cmd.category || 'GENERAL').toUpperCase().trim() || 'GENERAL';
        const key = cat + ':' + cmd.name;
        if (seen.has(key)) continue;
        seen.add(key);
        total++;
        (grouped[cat] = grouped[cat] || []).push(cmd.name);
    }
    for (const cat of Object.keys(grouped)) grouped[cat].sort((a, b) => a.localeCompare(b));
    // CORE first, rest alphabetical
    const all = Object.keys(grouped);
    const rest = all.filter(c => c !== 'CORE').sort((a, b) => a.localeCompare(b));
    const cats = [];
    if (grouped['CORE']) cats.push('CORE');
    cats.push(...rest);
    return { grouped, cats, total };
}

function buildCardsFromGroup(grouped, cats, onlyCat) {
    const pick = onlyCat ? cats.filter(c => c === onlyCat) : cats;
    const cards = [];
    for (const cat of pick) {
        const list = grouped[cat].slice();
        const parts = Math.max(1, Math.ceil(list.length / CMDS_PER_CARD));
        for (let i = 0; i < parts; i++) {
            cards.push({
                cat,
                title: `${iconFor(cat)} ${toSmallCaps(cat)}${parts > 1 ? ` · ${i + 1}/${parts}` : ''}`,
                commands: list.slice(i * CMDS_PER_CARD, (i + 1) * CMDS_PER_CARD)
            });
        }
    }
    return cards;
}

// ── WhatsApp native-flow helpers ─────────────────────────────────
const quickReply = (text, id) => ({
    name: 'quick_reply',
    buttonParamsJson: JSON.stringify({ display_text: text, id })
});
const urlButton = (text, url) => ({
    name: 'cta_url',
    buttonParamsJson: JSON.stringify({ display_text: text, url, merchant_url: url })
});

function relayInteractive(sock, jid, msg) {
    return sock.relayMessage(jid, msg.message, {
        messageId: msg.key.id,
        additionalNodes: [{
            tag: 'biz', attrs: {},
            content: [{
                tag: 'interactive', attrs: { type: 'native_flow', v: '1' },
                content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
            }]
        }]
    });
}

// Header image upload cache (20 min)
const MEDIA_TTL_MS = 20 * 60 * 1000;
const UPLOAD_TIMEOUT_MS = 8000;
const mediaCache = new Map();

async function getHeaderMedia(sock, prepareWAMessageMedia, timeoutMs) {
    const imageUrl = config.MENU_IMAGE;
    let localImage = null;
    const localPath = path.join(__dirname, '..', 'assets', 'menu.jpg');
    if (fs.existsSync(localPath)) localImage = fs.readFileSync(localPath);

    const key = `${String(sock.user?.id || '')}|${imageUrl || ''}|${localImage ? localImage.length : 0}`;
    const hit = mediaCache.get(key);
    if (hit && Date.now() - hit.at < MEDIA_TTL_MS) return hit.promise;

    const src = localImage ? { image: localImage } : (imageUrl ? { image: { url: imageUrl } } : null);
    if (!src) return null;

    const upload = Promise.race([
        prepareWAMessageMedia(src, { upload: sock.waUploadToServer }).then(r => r.imageMessage),
        new Promise((_, rej) => setTimeout(() => rej(new Error('image upload timeout')), timeoutMs || UPLOAD_TIMEOUT_MS))
    ]);

    const entry = { at: Date.now(), promise: upload };
    mediaCache.set(key, entry);
    upload.catch(() => { if (mediaCache.get(key) === entry) mediaCache.delete(key); });
    if (mediaCache.size > 20) mediaCache.delete(mediaCache.keys().next().value);
    return upload;
}

function footerText() { return FOOTER_TEXT; }

// Plain-text fallback (new box design)
function textMenu(page, pageCards, total, totalPages) {
    let t = buildMenuBox(total) + '\n\n';
    for (const c of pageCards) {
        t += `┌── ${c.title}\n`;
        for (const cmd of c.commands) t += `│ ${PREFIX}${cmd}\n`;
        t += `└──────────────\n\n`;
    }
    if (totalPages > 1) t += `📄 ᴘᴀɢᴇ ${page}/${totalPages} — next: ${PREFIX}cmenu ${page % totalPages + 1}\n\n`;
    t += `👑 ᴏᴡɴᴇʀ: https://wa.me/${DEFAULT_OWNER_NUMBER}\n`;
    t += `📢 ᴄʜᴀɴɴᴇʟ: ${CHANNEL_URL}`;
    return t.trim();
}

// ── Carousel builder ────────────────────────────────────────────
async function buildCarousel(sock, page, pageCards, total, totalPages, baileys, catFilter) {
    const { proto, prepareWAMessageMedia } = baileys;
    const IM = proto.Message.InteractiveMessage;

    let media = null;
    try {
        const img = await getHeaderMedia(sock, prepareWAMessageMedia);
        if (img) media = { imageMessage: img };
    } catch (_) {}

    const header = () => IM.Header.fromObject({
        title: '', subtitle: '', hasMediaAttachment: !!media, ...(media || {})
    });

    const makeCard = (body, buttons) => ({
        header: header(),
        body: IM.Body.fromObject({ text: body }),
        footer: IM.Footer.fromObject({ text: footerText() }),
        nativeFlowMessage: IM.NativeFlowMessage.fromObject({ buttons })
    });

    const cards = [];

    // 1) Info card (page 1 only)
    if (page === 1 && !catFilter) {
        const info = buildMenuBox(total) + '\n\n➡️ ꜱᴡɪᴘᴇ ꜰᴏʀ ᴄᴏᴍᴍᴀɴᴅꜱ ⬅️';
        const btns = [
            urlButton('👑 ᴏᴡɴᴇʀ', `https://wa.me/${DEFAULT_OWNER_NUMBER}`),
            urlButton('📢 ᴄʜᴀɴɴᴇʟ', CHANNEL_URL),
            quickReply('🏓 ᴘɪɴɢ', `${PREFIX}ping`)
        ];
        cards.push(makeCard(info, btns));
    }

    // 2) Category cards — same box design
    for (let idx = 0; idx < pageCards.length; idx++) {
        const c = pageCards[idx];
        const body =
            `┌── ${c.title}\n` +
            c.commands.map(x => `│ ${PREFIX}${x}`).join('\n') +
            `\n└──────────────`;
        const btns = c.commands.map(x => quickReply(x, `${PREFIX}${x}`));
        if (idx === pageCards.length - 1) btns.push(urlButton('📢 ᴄʜᴀɴɴᴇʟ', CHANNEL_URL));
        cards.push(makeCard(body, btns.slice(0, 10)));
    }

    // 3) Navigation card
    if (totalPages > 1) {
        const next = (page % totalPages) + 1;
        const body = page < totalPages
            ? `┌── 📝 ᴍᴏʀᴇ\n│ ᴘᴀɢᴇ ${page}/${totalPages}\n│ ➡️ ᴄᴏɴᴛɪɴᴜᴇ ɴᴇxᴛ\n└──────────────`
            : `┌── ✅ ᴇɴᴅ\n│ ᴘᴀɢᴇ ${page}/${totalPages}\n│ ᴀʟʟ ᴅᴏɴᴇ\n└──────────────`;
        const btns = [];
        const base = catFilter ? `${PREFIX}cmenu ${catFilter} ` : `${PREFIX}cmenu `;
        if (page < totalPages) btns.push(quickReply('➡️ ɴᴇxᴛ', base + next));
        btns.push(quickReply('🏠 ꜰɪʀꜱᴛ', base + '1'));
        if (catFilter) btns.push(quickReply('📂 ᴀʟʟ', `${PREFIX}cmenu`));
        btns.push(urlButton('📢 ᴄʜᴀɴɴᴇʟ', CHANNEL_URL));
        cards.push(makeCard(body, btns));
    }

    return IM.create({
        body: IM.Body.create({ text: `*${DEFAULT_BOT_NAME}* — ᴘᴀɢᴇ ${page}/${totalPages}` }),
        footer: IM.Footer.create({ text: footerText() }),
        carouselMessage: IM.CarouselMessage.fromObject({ cards, messageVersion: 1 })
    });
}

// ── Category view (text + Owner/Channel buttons) ────────────────
async function sendCategoryView(sock, msg, from, cat, grouped) {
    const baileys = require('@whiskeysockets/baileys');
    const { proto, prepareWAMessageMedia, generateWAMessageFromContent } = baileys;
    const IM = proto.Message.InteractiveMessage;
    const list = (grouped[cat] || []).slice();
    if (!list.length) return false;

    const head = `┌── ${iconFor(cat)} ${toSmallCaps(cat)}\n`;
    const foot = `└── 📦 ${list.length} ᴄᴏᴍᴍᴀɴᴅꜱ`;

    const MAX = 3000;
    const chunks = [];
    let cur = '';
    for (const c of list) {
        const row = `│ ${PREFIX}${c}\n`;
        if ((head + cur + row + foot).length > MAX) { chunks.push(cur); cur = ''; }
        cur += row;
    }
    chunks.push(cur);

    for (let i = 0; i < chunks.length - 1; i++) {
        await sock.sendMessage(from, {
            text: (i === 0 ? head : `┌── ${iconFor(cat)} ${toSmallCaps(cat)} · ${i + 1}/${chunks.length}\n`) + chunks[i]
        }, { quoted: msg });
    }
    const last = chunks.length - 1;
    const body = (last === 0 ? head : `┌── ${iconFor(cat)} ${toSmallCaps(cat)} · ${last + 1}/${chunks.length}\n`) + chunks[last] + foot;

    let header = IM.Header.fromObject({ title: '', subtitle: '', hasMediaAttachment: false });
    try {
        const img = await getHeaderMedia(sock, prepareWAMessageMedia);
        if (img) header = IM.Header.fromObject({ title: '', subtitle: '', hasMediaAttachment: true, imageMessage: img });
    } catch (_) {}

    const interactive = IM.create({
        header,
        body: IM.Body.create({ text: body }),
        footer: IM.Footer.create({ text: footerText() }),
        nativeFlowMessage: IM.NativeFlowMessage.fromObject({
            buttons: [
                urlButton('👑 ᴏᴡɴᴇʀ', `https://wa.me/${DEFAULT_OWNER_NUMBER}`),
                urlButton('📢 ᴄʜᴀɴɴᴇʟ', CHANNEL_URL)
            ]
        })
    });
    const out = generateWAMessageFromContent(from, {
        viewOnceMessage: {
            message: {
                messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                interactiveMessage: interactive
            }
        }
    }, { quoted: msg, userJid: sock.user?.id });
    await relayInteractive(sock, from, out);
    return true;
}

// ── Main sender ─────────────────────────────────────────────────
async function sendCarouselMenu(sock, msg, from, commandsMap, pageArg, catFilter) {
    const brand = await resolveBrand(sock);
    const BOT_NAME = brand.botName;
    const DEV_NAME = brand.ownerName;
    const OWNER_NUMBER = brand.ownerNumber;

    const { grouped, cats, total } = groupFromCommandsMap(commandsMap);

    // Category specific view
    if (catFilter) {
        const catUpper = String(catFilter).toUpperCase();
        if (await sendCategoryView(sock, msg, from, catUpper, grouped)) return true;
    }

    const cards = buildCardsFromGroup(grouped, cats, catFilter ? String(catFilter).toUpperCase() : null);
    const totalPages = Math.max(1, Math.ceil(cards.length / CARDS_PER_PAGE));
    let page = parseInt(pageArg, 10);
    if (!Number.isFinite(page) || page < 1) page = 1;
    if (page > totalPages) page = totalPages;
    const pageCards = cards.slice((page - 1) * CARDS_PER_PAGE, page * CARDS_PER_PAGE);

    try {
        const baileys = require('@whiskeysockets/baileys');
        const interactive = await buildCarousel(sock, page, pageCards, total, totalPages, baileys, catFilter);
        const out = baileys.generateWAMessageFromContent(from, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: interactive
                }
            }
        }, { quoted: msg, userJid: sock.user?.id });
        await relayInteractive(sock, from, out);
        return true;
    } catch (e) {
        console.error('cmenu carousel error:', e && e.message);
        sendCarouselMenu.lastFallback = textMenu(page, pageCards, total, totalPages);
        return false;
    }
}

// ── COMMAND EXPORT ──────────────────────────────────────────────
module.exports = {
    name: 'cmenu',
    aliases: ['swipemenu', 'cardmenu', 'cmenu1'],
    category: 'CORE',
    description: 'Swipe-able card menu with tappable buttons',
    async execute({ sock, msg, from, args, commands }) {
        const pageArg = (args && args[0]) || '';
        const catFilter = (args && args[1]) || '';

        const ok = await sendCarouselMenu(sock, msg, from, commands, pageArg, catFilter);
        if (!ok) {
            await sock.sendMessage(from, { text: sendCarouselMenu.lastFallback }, { quoted: msg });
        }
    }
};
