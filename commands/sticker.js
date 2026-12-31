module.exports = {
    name: 'sticker',
    aliases: ['s', 'stiker', 'stick'],
    category: 'TOOLS',
    description: 'Image/Video ko sticker banao (reply ya caption)',
    async execute({ sock, msg, from }) {
        try {
            const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
            const hasImage = msg.message?.imageMessage || quoted?.imageMessage;
            const hasVideo = msg.message?.videoMessage || quoted?.videoMessage;
            if (!hasImage && !hasVideo) {
                await sock.sendMessage(from, { text: '┌── *ꜱᴛɪᴄᴋᴇʀ*\n│ Image/Video pe reply karke\n│ `.sticker` likho\n└──────────────' }, { quoted: msg });
                return;
            }
            await sock.sendMessage(from, { text: '⏳ *Sticker ban raha hai...*' }, { quoted: msg });
            const { downloadMediaMessage } = require('@whiskeysockets/baileys');
            const targetMsg = hasImage || hasVideo
                ? (quoted ? { key: msg.message.extendedTextMessage.contextInfo.stanzaId ? msg : msg, message: quoted } : msg)
                : msg;
            // Prefer media from current or quoted
            let mediaMsg = msg;
            if (quoted && (quoted.imageMessage || quoted.videoMessage)) {
                mediaMsg = {
                    key: {
                        remoteJid: from,
                        id: msg.message.extendedTextMessage.contextInfo.stanzaId,
                        fromMe: false,
                        participant: msg.message.extendedTextMessage.contextInfo.participant
                    },
                    message: quoted
                };
            }
            const buffer = await downloadMediaMessage(mediaMsg, 'buffer', {}, { logger: undefined, reuploadRequest: sock.updateMediaMessage });
            await sock.sendMessage(from, {
                sticker: buffer,
                packname: '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓',
                author: '𝐀𝐌𝐀𝐍 𝐔𝐋𝐋𝐀𝐇'
            }, { quoted: msg });
        } catch (e) {
            console.error('[sticker]', e.message);
            await sock.sendMessage(from, { text: '❌ Sticker banane mein error. Image/video reply karke try karo.' }, { quoted: msg });
        }
    }
};
