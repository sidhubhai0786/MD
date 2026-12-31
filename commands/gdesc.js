module.exports = {
    name: 'gdesc',
    aliases: ['setdesc', 'groupdesc', 'description'],
    category: 'GROUP',
    description: 'Group description change karein (admin only)',
    async execute({ sock, msg, from, isOwner, args, q }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const desc = q || args.join(' ');
        if (!desc) return sock.sendMessage(from, { text: '❌ Usage: `.gdesc New description here`' }, { quoted: msg });
        await sock.groupUpdateDescription(from, desc);
        await sock.sendMessage(from, { text: `✅ Group description updated.` }, { quoted: msg });
    }
};
