module.exports = {
    name: 'readmore',
    aliases: ['more', 'spoiler'],
    category: 'PERSONAL',
    description: 'Read more / spoiler text banaein',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.readmore Hello | This is hidden`' }, { quoted: msg });
        const parts = q.split('|');
        const visible = parts[0]?.trim() || 'Read more';
        const hidden = parts[1]?.trim() || q;
        const readMore = String.fromCharCode(8206).repeat(4001);
        await sock.sendMessage(from, { text: visible + readMore + hidden }, { quoted: msg });
    }
};
