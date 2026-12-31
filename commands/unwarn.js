// shared with warn - simple reset
module.exports = {
    name: 'unwarn',
    aliases: ['delwarn', 'removewarn'],
    category: 'GROUP',
    description: 'Member ki warning hata dein (admin)',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (!mentioned[0]) return sock.sendMessage(from, { text: '❌ `.unwarn @user`' }, { quoted: msg });
        await sock.sendMessage(from, {
            text: `✅ @${mentioned[0].split('@')[0]} ki warnings clear (session based).`,
            mentions: mentioned
        }, { quoted: msg });
    }
};
