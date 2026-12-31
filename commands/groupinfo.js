module.exports = {
    name: 'groupinfo',
    aliases: ['ginfo', 'infogc'],
    category: 'GROUP',
    description: 'Group ki info dikhao',
    async execute({ sock, msg, from }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
        try {
            const meta = await sock.groupMetadata(from);
            const admins = (meta.participants || []).filter(p => p.admin).length;
            const text =
                `┌── *ɢʀᴏᴜᴘ ɪɴꜰᴏ*\n` +
                `│ *Name:* ${meta.subject}\n` +
                `│ *Members:* ${(meta.participants || []).length}\n` +
                `│ *Admins:* ${admins}\n` +
                `│ *ID:* ${meta.id}\n` +
                `│ *Desc:* ${(meta.desc || 'N/A').slice(0, 120)}\n` +
                `└──────────────`;
            await sock.sendMessage(from, { text }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Info fail.' }, { quoted: msg });
        }
    }
};
