module.exports = {
    name: 'leave',
    aliases: ['left', 'botleave', 'exitgroup'],
    category: 'GROUP',
    description: 'Bot ko group se nikal dein (admin/owner)',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin && !isOwner) return sock.sendMessage(from, { text: '❌ Admin/Owner only.' }, { quoted: msg });
        await sock.sendMessage(from, { text: '👋 *Leaving group...*' }, { quoted: msg });
        await sock.groupLeave(from);
    }
};
