module.exports = {
    name: 'setppgc',
    aliases: ['gcpp', 'setgcpp', 'grouppp'],
    category: 'GROUP',
    description: 'Group profile picture change (reply image) - admin',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const ctx = msg.message?.extendedTextMessage?.contextInfo;
        const quoted = ctx?.quotedMessage;
        if (!quoted?.imageMessage) return sock.sendMessage(from, { text: '❌ Image pe reply karke `.setppgc` likho.' }, { quoted: msg });
        try {
            const { downloadMediaMessage } = require('@whiskeysockets/baileys');
            const buffer = await downloadMediaMessage({ key: { remoteJid: from, id: ctx.stanzaId, participant: ctx.participant }, message: quoted }, 'buffer', {});
            await sock.updateProfilePicture(from, buffer);
            await sock.sendMessage(from, { text: '✅ *Group profile picture updated!*' }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Fail: ' + (e.message || 'error') }, { quoted: msg });
        }
    }
};
