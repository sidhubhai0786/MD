module.exports = {
    name: 'percent',
    aliases: ['percentage', 'howmuch'],
    category: 'FUN',
    description: 'Random percentage kisi cheez ka',
    async execute({ sock, msg, from, q }) {
        const p = Math.floor(Math.random() * 101);
        await sock.sendMessage(from, { text: `📊 *${q || 'Something'}*\n\n*${p}%*` }, { quoted: msg });
    }
};
