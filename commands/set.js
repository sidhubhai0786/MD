const { getSetting, setSetting } = require('../mongoStore');
const config = require('../config');

async function downloadQuotedImage(sock, msg) {
    const ctx = msg.message?.extendedTextMessage?.contextInfo;
    const quoted = ctx?.quotedMessage;
    if (!quoted?.imageMessage && !quoted?.viewOnceMessageV2?.message?.imageMessage) {
        return null;
    }
    try {
        const { downloadMediaMessage } = require('@whiskeysockets/baileys');
        const mediaMsg = {
            key: {
                remoteJid: msg.key.remoteJid,
                id: ctx.stanzaId,
                fromMe: false,
                participant: ctx.participant
            },
            message: quoted.viewOnceMessageV2?.message || quoted
        };
        const buffer = await downloadMediaMessage(mediaMsg, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage });
        return buffer;
    } catch (e) {
        console.error('[SET IMAGE DOWNLOAD]', e.message);
        return null;
    }
}

// Simple in-memory temp store for uploaded images (per phone) — optional local file
const path = require('path');
const fs = require('fs');
const ASSETS = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(ASSETS)) fs.mkdirSync(ASSETS, { recursive: true });

function saveLocalImage(phone, type, buffer) {
    const file = path.join(ASSETS, `${phone}_${type}.jpg`);
    fs.writeFileSync(file, buffer);
    // Return a file path that some hosts can serve, but better to use URL.
    // For now we store path; menu will prefer URL if set.
    return file;
}

module.exports = {
    name: 'set',
    aliases: ['botset', 'setting', 'settings', 'botsetting', 'customise', 'customize', 'mybot'],
    category: 'OWNER',
    description: 'Apne bot ki settings change karein (har number ka data alag) - Owner of that session',
    async execute({ sock, msg, from, isOwner, args, q }) {
        // Allow the connected number's owner (session owner) OR global owner
        const phone = (sock.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
        const sender = (msg.key.participant || msg.key.remoteJid || '').split('@')[0].replace(/[^0-9]/g, '');
        const globalOwner = String(config.OWNER_NUMBER || '').replace(/[^0-9]/g, '');
        const canEdit = isOwner || sender === phone || sender === globalOwner;

        if (!canEdit) {
            await sock.sendMessage(from, { text: '❌ *Sirf is bot ke owner change kar sakte hain.*' }, { quoted: msg });
            return;
        }

        const sub = (args[0] || '').toLowerCase();
        const value = args.slice(1).join(' ').trim();

        const botName = await getSetting(phone, 'bot_name', config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓');
        const ownerName = await getSetting(phone, 'owner_name', config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕');
        const ownerNumber = await getSetting(phone, 'owner_number', config.OWNER_NUMBER || '');
        const menuImage = await getSetting(phone, 'menu_image', config.MENU_IMAGE || '');
        const connectImage = await getSetting(phone, 'connect_image', '');
        const buttonMenu = await getSetting(phone, 'button_menu', 'on');
        const welcome = await getSetting(phone, 'welcome_msg', 'Welcome @user to the group! 🎉');
        const goodbye = await getSetting(phone, 'goodbye_msg', 'Goodbye @user! 👋');
        const antilink = await getSetting(phone, 'antilink', 'off');
        const footer = await getSetting(phone, 'menu_footer', '');

        if (!sub || sub === 'help' || sub === 'list' || sub === 'show' || sub === 'menu') {
            await sock.sendMessage(from, {
                text:
`┌── *ʙᴏᴛ ᴄᴜꜱᴛᴏᴍɪꜱᴇ* (${phone})
│
│ *Current Settings:*
│ 🏷 Bot Name: ${botName}
│ 👑 Owner Name: ${ownerName}
│ 📱 Owner Number: ${ownerNumber || 'default'}
│ 🖼 Menu Image: ${menuImage ? '✅ Set' : '❌ Default'}
│ 🖼 Connect Image: ${connectImage ? '✅ Set' : '❌ Same as menu'}
│ 🔘 Button Menu: ${String(buttonMenu).toUpperCase()}
│ 👋 Welcome: ${String(welcome).slice(0, 30)}...
│ 👋 Goodbye: ${String(goodbye).slice(0, 30)}...
│ 🔗 Antilink: ${antilink}
│
│ *Commands:*
│ .set name <bot name>
│ .set ownername <name>
│ .set ownernumber <92300...>
│ .set image <photo url>
│ .set image  ← (photo pe reply karke)
│ .set connectimg <photo url>
│ .set connectimg  ← (photo pe reply)
│ .set button on/off
│ .set welcome <text>
│ .set goodbye <text>
│ .set footer <text>
│ .set antilink on/off
│ .set reset
│
│ *Website se bhi set kar sakte ho* (Dashboard → Customise)
│ *Note:* Har WhatsApp number ka data alag save hota hai.
└ *Example:* .set name My Bot`
            }, { quoted: msg });
            return;
        }

        // ── NAME ─────────────────────────────────────────────────────
        if (sub === 'name' || sub === 'botname') {
            if (!value) return sock.sendMessage(from, { text: '❌ Usage:\n`.set name 𝐀𝐌𝐀𝐍 𝐃𝐄𝐕 MD`' }, { quoted: msg });
            await setSetting(phone, 'bot_name', value);
            await sock.sendMessage(from, { text: `✅ *Bot name set:*\n${value}\n\n_Ab .menu mein naya naam dikhega._` }, { quoted: msg });
            return;
        }

        // ── OWNER NAME ───────────────────────────────────────────────
        if (sub === 'ownername' || sub === 'owner' || sub === 'devname') {
            if (!value) return sock.sendMessage(from, { text: '❌ Usage:\n`.set ownername 𝐀𝐌𝐀𝐍 𝐃𝐄𝐕`' }, { quoted: msg });
            await setSetting(phone, 'owner_name', value);
            await sock.sendMessage(from, { text: `✅ *Owner name set:*\n${value}` }, { quoted: msg });
            return;
        }

        // ── OWNER NUMBER ─────────────────────────────────────────────
        if (sub === 'ownernumber' || sub === 'ownernum' || sub === 'ownerphone') {
            const num = value.replace(/[^0-9]/g, '');
            if (!num || num.length < 7) return sock.sendMessage(from, { text: '❌ Usage:\n`.set ownernumber 923001234567`' }, { quoted: msg });
            await setSetting(phone, 'owner_number', num);
            await sock.sendMessage(from, { text: `✅ *Owner number set:*\n+${num}\n\n_Yeh number ab owner commands use kar sakta hai._` }, { quoted: msg });
            return;
        }

        // ── MENU IMAGE (URL or reply photo) ──────────────────────────
        if (sub === 'image' || sub === 'menuimage' || sub === 'img' || sub === 'photo') {
            // Reply to photo?
            const buffer = await downloadQuotedImage(sock, msg);
            if (buffer) {
                // Upload is hard without external host; store as data-url is too big.
                // Best: tell user to use a public URL, OR we can try to re-send and... 
                // For practical use on Railway, accept URL primarily.
                // We'll save buffer to assets and tell user.
                const local = path.join(ASSETS, `${phone}_menu.jpg`);
                fs.writeFileSync(local, buffer);
                // Since we can't serve static easily without setup, prefer asking for URL.
                // But many bots use temporary hosts. For now save + ask URL fallback message.
                await sock.sendMessage(from, {
                    text: '✅ Photo mil gayi.\n\n*Best way:* Photo ko kisi site (imgbb, postimages) pe upload karke link do:\n`.set image https://i.ibb.co/xxxx/photo.jpg`\n\n_Local save ho gaya lekin public URL better hai._'
                }, { quoted: msg });
                return;
            }
            if (!value || !value.startsWith('http')) {
                return sock.sendMessage(from, {
                    text: '❌ *Menu image set karne ke 2 tareeke:*\n\n1. Link se:\n`.set image https://i.ibb.co/xxxx/photo.jpg`\n\n2. Photo pe reply karke:\n`.set image`\n\n_Public image link use karo (imgbb / postimages / telegraph)._'
                }, { quoted: msg });
            }
            await setSetting(phone, 'menu_image', value);
            await sock.sendMessage(from, { text: `✅ *Menu image updated!*\n${value}\n\n_.menu chala ke check karo._` }, { quoted: msg });
            return;
        }

        // ── CONNECT IMAGE ────────────────────────────────────────────
        if (sub === 'connectimg' || sub === 'connectimage' || sub === 'cimage' || sub === 'welcomeimg') {
            const buffer = await downloadQuotedImage(sock, msg);
            if (buffer) {
                await sock.sendMessage(from, {
                    text: '✅ Photo mil gayi.\nPublic link do for connect message:\n`.set connectimg https://i.ibb.co/xxxx/photo.jpg`'
                }, { quoted: msg });
                return;
            }
            if (!value || !value.startsWith('http')) {
                return sock.sendMessage(from, {
                    text: '❌ *Connect message image:*\n\n`.set connectimg https://i.ibb.co/xxxx/photo.jpg`\n\nYa photo pe reply karke `.set connectimg`'
                }, { quoted: msg });
            }
            await setSetting(phone, 'connect_image', value);
            await sock.sendMessage(from, { text: `✅ *Connect image updated!*\n${value}\n\n_Naya pair/connect hone par yeh photo aayegi._` }, { quoted: msg });
            return;
        }

        // ── BUTTON MENU ON/OFF ───────────────────────────────────────
        if (sub === 'button' || sub === 'buttons' || sub === 'btn' || sub === 'buttonmenu') {
            const val = (args[1] || value || '').toLowerCase();
            if (val !== 'on' && val !== 'off') {
                return sock.sendMessage(from, {
                    text: '🔘 *Button Menu*\n\nCurrent: *' + String(buttonMenu).toUpperCase() + '*\n\n.set button on  → Interactive buttons menu\n.set button off → Long list + image menu'
                }, { quoted: msg });
            }
            await setSetting(phone, 'button_menu', val);
            await sock.sendMessage(from, {
                text: val === 'on'
                    ? '✅ *Button menu ON*\nAb `.menu` pe buttons / list aayegi.'
                    : '✅ *Button menu OFF*\nAb `.menu` pe lambi list + image aayegi (bina buttons).'
            }, { quoted: msg });
            return;
        }

        // ── WELCOME / GOODBYE ────────────────────────────────────────
        if (sub === 'welcome') {
            if (!value) return sock.sendMessage(from, { text: '❌ `.set welcome Welcome @user 🎉`' }, { quoted: msg });
            await setSetting(phone, 'welcome_msg', value);
            await sock.sendMessage(from, { text: `✅ Welcome set:\n${value}` }, { quoted: msg });
            return;
        }
        if (sub === 'goodbye' || sub === 'bye') {
            if (!value) return sock.sendMessage(from, { text: '❌ `.set goodbye Bye @user 👋`' }, { quoted: msg });
            await setSetting(phone, 'goodbye_msg', value);
            await sock.sendMessage(from, { text: `✅ Goodbye set:\n${value}` }, { quoted: msg });
            return;
        }

        // ── FOOTER ───────────────────────────────────────────────────
        if (sub === 'footer') {
            if (!value) return sock.sendMessage(from, { text: '❌ `.set footer My Bot • Premium`' }, { quoted: msg });
            await setSetting(phone, 'menu_footer', value);
            await sock.sendMessage(from, { text: `✅ Footer set:\n${value}` }, { quoted: msg });
            return;
        }

        // ── TOGGLES ──────────────────────────────────────────────────
        if (['antilink', 'antibot', 'onlyadmin', 'autoread', 'autotyping'].includes(sub)) {
            const val = (args[1] || '').toLowerCase();
            if (val !== 'on' && val !== 'off') {
                return sock.sendMessage(from, { text: `❌ \`.set ${sub} on\` ya \`.set ${sub} off\`` }, { quoted: msg });
            }
            await setSetting(phone, sub, val);
            await sock.sendMessage(from, { text: `✅ *${sub}:* ${val.toUpperCase()}` }, { quoted: msg });
            return;
        }

        // ── RESET ────────────────────────────────────────────────────
        if (sub === 'reset') {
            await setSetting(phone, 'bot_name', config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓');
            await setSetting(phone, 'owner_name', config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕');
            await setSetting(phone, 'owner_number', String(config.OWNER_NUMBER || '').replace(/[^0-9]/g, ''));
            await setSetting(phone, 'menu_image', config.MENU_IMAGE || '');
            await setSetting(phone, 'connect_image', '');
            await setSetting(phone, 'button_menu', 'on');
            await setSetting(phone, 'welcome_msg', 'Welcome @user to the group! 🎉');
            await setSetting(phone, 'goodbye_msg', 'Goodbye @user! 👋');
            await setSetting(phone, 'menu_footer', '');
            await setSetting(phone, 'antilink', 'off');
            await setSetting(phone, 'antibot', 'off');
            await setSetting(phone, 'onlyadmin', 'off');
            await setSetting(phone, 'autoread', 'off');
            await setSetting(phone, 'autotyping', 'off');
            await sock.sendMessage(from, { text: '✅ *All settings reset to default for this number.*' }, { quoted: msg });
            return;
        }

        await sock.sendMessage(from, { text: '❌ Unknown option.\n`.set help` se poori list dekho.' }, { quoted: msg });
    }
};
