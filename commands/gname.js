module.exports = {
    name: 'gname',
    aliases: ['setgname', 'groupname', 'changename'],
    category: 'GROUP',
    description: 'Group ka naam change karein (admin only)',
    async execute({ sock, msg, from, isOwner, args, q }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein use karein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const name = q || args.join(' ');
        if (!name) return sock.sendMessage(from, { text: '❌ Usage: `.gname New Group Name`' }, { quoted: msg });
        await sock.groupUpdateSubject(from, name);
        await sock.sendMessage(from, { text: `✅ Group name change: *${name}*` }, { quoted: msg });
    }
};
