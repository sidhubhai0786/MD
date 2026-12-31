module.exports = {
    name: 'toimg',
    aliases: ['toimage', 'jpg'],
    category: 'TOOLS',
    description: 'Sticker ko image mein convert karo',
    async execute({ sock, msg, from }) {
        try {
            const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
            if (!quoted?.stickerMessage) {
                await sock.sendMessage(from, { text: '┌── *ᴛᴏɪᴍɢ*\n│ Sticker pe reply karke\n│ `.toimg` likho\n└──────────────' }, { quoted: msg });
                return;
            }
            const { downloadMediaMessage } = require('@whiskeysockets/baileys');
            const mediaMsg = {
                key: {
                    remoteJid: from,
                    id: msg.message.extendedTextMessage.contextInfo.stanzaId,
                    fromMe: false,
                    participant: msg.message.extendedTextMessage.contextInfo.participant
                },
                message: quoted
            };
            const buffer = await downloadMediaMessage(mediaMsg, 'buffer', {}, { logger: undefined, reuploadRequest: sock.updateMediaMessage });
            await sock.sendMessage(from, { image: buffer, caption: '✅ *Converted*' }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Convert fail. Sticker pe reply karke try karo.' }, { quoted: msg });
        }
    }
};
