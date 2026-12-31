const { FOOTER_TEXT } = require('../style');
const config = require('../config');
const { sanitizeNumber, startSession, getSessionStatus } = require('../pairSystem');

const PREFIX = '.';
const CODE_WAIT_MS = 15000;      // max wait for pairing code
const CODE_POLL_MS = 800;        // polling interval

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

module.exports = {
    name: 'pair',
    aliases: ['pairing', 'getcode', 'linknumber'],
    category: 'OWNER',
    description: 'Generate WhatsApp pairing code for a number (Owner only)',
    async execute({ sock, msg, from, isOwner, args }) {
        // ── Owner only ────────────────────────────────────────────
        if (!isOwner) {
            await sock.sendMessage(from, {
                text: `┌── ❌ ᴇʀʀᴏʀ\n│ ᴏᴡɴᴇʀ ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ\n└──────────────`
            }, { quoted: msg });
            return;
        }

        // ── Number validate ───────────────────────────────────────
        const raw = (args && args[0]) || '';
        const phone = sanitizeNumber(raw);

        if (!phone || phone.length < 7 || phone.length > 15) {
            await sock.sendMessage(from, {
                text:
                    `┌── 📱 ᴘᴀɪʀ ᴄᴏᴅᴇ\n` +
                    `│ ᴜꜱᴀɢᴇ: ${PREFIX}pair 923001234567\n` +
                    `│ ɴᴏᴛᴇ: ᴄᴏᴜɴᴛʀʏ ᴄᴏᴅᴇ ᴋᴇ ꜱᴀᴛʜ\n` +
                    `│ ᴅɪɢɪᴛꜱ ᴏɴʟʏ (ɴᴏ + ᴏʀ -)\n` +
                    `└──────────────`
            }, { quoted: msg });
            return;
        }

        // ── Already connected check ───────────────────────────────
        const existing = getSessionStatus(phone);
        if (existing && existing.status === 'connected') {
            await sock.sendMessage(from, {
                text:
                    `┌── ✅ ᴀʟʀᴇᴀᴅʏ ᴄᴏɴɴᴇᴄᴛᴇᴅ\n` +
                    `│ ɴᴜᴍʙᴇʀ: +${phone}\n` +
                    `│ ᴛʜɪꜱ ɴᴜᴍʙᴇʀ ɪꜱ ᴀʟʀᴇᴀᴅʏ ʟɪɴᴋᴇᴅ\n` +
                    `└──────────────`
            }, { quoted: msg });
            return;
        }

        await sock.sendMessage(from, {
            text:
                `┌── 🔗 ᴘᴀɪʀɪɴɢ\n` +
                `│ ɴᴜᴍʙᴇʀ: +${phone}\n` +
                `│ ɢᴇɴᴇʀᴀᴛɪɴɢ ᴄᴏᴅᴇ...\n` +
                `└──────────────`
        }, { quoted: msg });

        // ── Call pairSystem.startSession() ──────────────────────────
        try {
            await startSession(phone, true);
        } catch (err) {
            console.error('[PAIR] startSession failed:', err.message);
            await sock.sendMessage(from, {
                text:
                    `┌── ❌ ᴘᴀɪʀ ꜰᴀɪʟᴇᴅ\n` +
                    `│ ɴᴜᴍʙᴇʀ: +${phone}\n` +
                    `│ ${err.message || 'Unknown error'}\n` +
                    `└──────────────`
            }, { quoted: msg });
            return;
        }

        // ── Poll pairingStatus for code ──────────────────────────
        let code = null;
        let status = 'connecting';
        let lastError = null;
        const deadline = Date.now() + CODE_WAIT_MS;

        while (Date.now() < deadline) {
            const st = getSessionStatus(phone);
            status = st?.status || 'idle';
            if (st?.code) { code = st.code; break; }
            if (status === 'error') { lastError = st.error || 'Pairing failed'; break; }
            if (status === 'connected') break;
            await sleep(CODE_POLL_MS);
        }

        // ── Connected already? ────────────────────────────────────
        if (status === 'connected') {
            await sock.sendMessage(from, {
                text:
                    `┌── ✅ ᴄᴏɴɴᴇᴄᴛᴇᴅ\n` +
                    `│ ɴᴜᴍʙᴇʀ: +${phone}\n` +
                    `│ ʙᴏᴛ ɪꜱ ɴᴏᴡ ᴀᴄᴛɪᴠᴇ\n` +
                    `└──────────────`
            }, { quoted: msg });
            return;
        }

        // ── Code mila? Reply with formatted code + COPY BUTTON ────
        if (code) {
            const formatted = String(code).match(/.{1,4}/g)?.join('-') || code;

            const messageText = 
                `┌── ✅ ᴘᴀɪʀ ᴄᴏᴅᴇ ɢᴇɴᴇʀᴀᴛᴇᴅ\n` +
                `│\n` +
                `│ 📱 ɴᴜᴍʙᴇʀ: +${phone}\n` +
                `│ 🔑 ᴄᴏᴅᴇ: *${formatted}*\n` +
                `│\n` +
                `│ 📲 ɪɴꜱᴛʀᴜᴄᴛɪᴏɴꜱ:\n` +
                `│ 1. ᴏᴘᴇɴ ᴡʜᴀᴛꜱᴀᴘᴘ ᴏɴ ᴛʜᴀᴛ ᴘʜᴏɴᴇ\n` +
                `│ 2. ꜱᴇᴛᴛɪɴɢꜱ → ʟɪɴᴋᴇᴅ ᴅᴇᴠɪᴄᴇꜱ\n` +
                `│ 3. ʟɪɴᴋ ᴡɪᴛʜ ᴘʜᴏɴᴇ ɴᴜᴍʙᴇʀ\n` +
                `│ 4. ᴇɴᴛᴇʀ ᴛʜᴇ 8-ᴅɪɢɪᴛ ᴄᴏᴅᴇ\n` +
                `│\n` +
                `│ ⏱️ ᴄᴏᴅᴇ ᴇxᴘɪʀᴇꜱ ɪɴ ~3 ᴍɪɴᴜᴛᴇꜱ\n` +
                `│\n` +
                `└ 👇 ᴛᴀᴘ ʙᴇʟᴏᴡ ᴛᴏ ᴄᴏᴘʏ ᴄᴏᴅᴇ`;

            try {
                // Native Flow Button (Copy feature)
                const baileys = require('@whiskeysockets/baileys');
                const { proto, generateWAMessageFromContent } = baileys;
                const IM = proto.Message.InteractiveMessage;

                const interactive = IM.create({
                    body: IM.Body.create({ text: messageText }),
                    footer: IM.Footer.create({ text: FOOTER_TEXT }),
                    nativeFlowMessage: IM.NativeFlowMessage.fromObject({
                        buttons: [
                            {
                                name: 'cta_copy',
                                buttonParamsJson: JSON.stringify({
                                    display_text: '📋 Copy Code',
                                    copy_code: formatted // Jo code copy hoga (bina dash ke ya dash ke sath)
                                })
                            }
                        ]
                    })
                });

                const msgPayload = generateWAMessageFromContent(from, {
                    viewOnceMessage: {
                        message: {
                            messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                            interactiveMessage: interactive
                        }
                    }
                }, { quoted: msg, userJid: sock.user?.id });

                // Relay message with interactive native flow nodes
                await sock.relayMessage(from, msgPayload.message, {
                    messageId: msgPayload.key.id,
                    additionalNodes: [{
                        tag: 'biz', attrs: {},
                        content: [{
                            tag: 'interactive', attrs: { type: 'native_flow', v: '1' },
                            content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
                        }]
                    }]
                });

            } catch (err) {
                console.error('[PAIR BUTTON ERROR]', err.message);
                // Fallback: Agar button fail ho jaye to simple text bhej do
                await sock.sendMessage(from, { text: messageText }, { quoted: msg });
            }

            console.log(`[PAIR] Code for +${phone}: ${code}`);
            return;
        }

        // ── Timeout / error ───────────────────────────────────────
        await sock.sendMessage(from, {
            text:
                `┌── ❌ ᴘᴀɪʀ ꜰᴀɪʟᴇᴅ\n` +
                `│ ɴᴜᴍʙᴇʀ: +${phone}\n` +
                `│ ${lastError || 'Timeout — try again'}\n` +
                `└──────────────`
        }, { quoted: msg });
    }
};
