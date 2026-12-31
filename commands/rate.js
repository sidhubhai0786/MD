module.exports = {
    name: 'rate',
    aliases: ['howgay', 'gaymeter'],
    category: 'FUN',
    description: 'Rate someone randomly',
    async execute({ sock, msg, from, q }) {
        const target = q || msg.pushName || 'You';
        const score = Math.floor(Math.random() * 101);
        await sock.sendMessage(from, {
            text: `📊 *Rate*\n\n*${target}* → *${score}/100*\n${'█'.repeat(Math.floor(score / 10))}${'░'.repeat(10 - Math.floor(score / 10))}`
        }, { quoted: msg });
    }
};
