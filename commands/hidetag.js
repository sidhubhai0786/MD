module.exports = {
    name: 'hidetag',
    aliases: ['htag', 'hide'],
    category: 'GROUP',
    description: 'Hidden tag (message ke saath sab ko mention)',
    async execute({ sock, msg, from, q }) {
        if (!from.endsWith('@g.us')) {
            await sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
            return;
        }
        try {
            const meta = await sock.groupMetadata(from);
            const mentions = (meta.participants || []).map(p => p.id || p);
            await sock.sendMessage(from, { text: q || '📢', mentions }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Hidetag fail.' }, { quoted: msg });
        }
    }
};
