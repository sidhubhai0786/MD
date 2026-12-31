// improved hidetag
module.exports = {
    name: 'ht',
    aliases: ['hidetagall', 'htag'],
    category: 'GROUP',
    description: 'Hidden tag all members with custom text (admin)',
    async execute({ sock, msg, from, isOwner, q }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const text = q || 'Hello everyone!';
        const mentions = meta.participants.map(p => p.id);
        await sock.sendMessage(from, { text, mentions });
    }
};
