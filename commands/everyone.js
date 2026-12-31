module.exports = {
    name: 'everyone',
    aliases: ['all', 'mentionall'],
    category: 'GROUP',
    description: 'Sabko mention (admin recommended)',
    async execute({ sock, msg, from, isOwner, q }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const text = q || 'Attention everyone!';
        const mentions = meta.participants.map(p => p.id);
        let body = text + '\n\n';
        mentions.forEach((m, i) => { body += `@${m.split('@')[0]} `; if ((i+1)%5===0) body += '\n'; });
        await sock.sendMessage(from, { text: body, mentions });
    }
};
