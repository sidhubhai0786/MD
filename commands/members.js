module.exports = {
    name: 'members',
    aliases: ['listmembers', 'memberlist', 'gmembers'],
    category: 'GROUP',
    description: 'Group members count aur list (summary)',
    async execute({ sock, msg, from }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const total = meta.participants.length;
        const admins = meta.participants.filter(p => p.admin).length;
        await sock.sendMessage(from, {
            text: `┌── *ɢʀᴏᴜᴘ ᴍᴇᴍʙᴇʀꜱ*\n│ *Name:* ${meta.subject}\n│ *Total:* ${total}\n│ *Admins:* ${admins}\n│ *Members:* ${total - admins}\n└──────────────`
        }, { quoted: msg });
    }
};
