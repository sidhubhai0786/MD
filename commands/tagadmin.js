module.exports = {
    name: 'tagadmin',
    aliases: ['admins', 'adminlist', 'listadmin'],
    category: 'GROUP',
    description: 'Group ke saare admins tag karein',
    async execute({ sock, msg, from }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const admins = meta.participants.filter(p => p.admin);
        if (!admins.length) return sock.sendMessage(from, { text: '❌ Koi admin nahi mila.' }, { quoted: msg });
        let text = `👑 *Group Admins* (${admins.length})\n\n`;
        const mentions = [];
        admins.forEach((a, i) => {
            text += `${i + 1}. @${a.id.split('@')[0]}\n`;
            mentions.push(a.id);
        });
        await sock.sendMessage(from, { text, mentions }, { quoted: msg });
    }
};
