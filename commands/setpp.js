module.exports = {
    name: 'setpp',
    aliases: ['setbotpp', 'botpp'],
    category: 'OWNER',
    description: 'Bot ki profile picture change (reply image) - owner',
    async execute({ sock, msg, from, isOwner }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        const ctx = msg.message?.extendedTextMessage?.contextInfo;
        const quoted = ctx?.quotedMessage;
        if (!quoted?.imageMessage) return sock.sendMessage(from, { text: '❌ Image pe reply karke `.setpp`' }, { quoted: msg });
        try {
            const { downloadMediaMessage } = require('@whiskeysockets/baileys');
            const buffer = await downloadMediaMessage({ key: { remoteJid: from, id: ctx.stanzaId, participant: ctx.participant }, message: quoted }, 'buffer', {});
            await sock.updateProfilePicture(sock.user.id, buffer);
            await sock.sendMessage(from, { text: '✅ *Bot profile picture updated!*' }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ ' + (e.message || 'fail') }, { quoted: msg });
        }
    }
};
