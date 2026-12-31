module.exports = {
    name: 'groupstats',
    aliases: ['gstats', 'stats'],
    category: 'GROUP',
    description: 'Group statistics',
    async execute({ sock, msg, from }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const created = meta.creation ? new Date(meta.creation * 1000).toLocaleDateString() : 'Unknown';
        await sock.sendMessage(from, {
            text: `📊 *Group Stats*\n\n*Name:* ${meta.subject}\n*ID:* ${meta.id}\n*Created:* ${created}\n*Members:* ${meta.participants.length}\n*Admins:* ${meta.participants.filter(p=>p.admin).length}\n*Desc:* ${(meta.desc || 'None').slice(0, 80)}`
        }, { quoted: msg });
    }
};
