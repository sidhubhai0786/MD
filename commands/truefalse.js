module.exports = {
    name: 'tf',
    aliases: ['truefalse', 'yesno'],
    category: 'FUN',
    description: 'True / False random answer',
    async execute({ sock, msg, from, q }) {
        const ans = Math.random() > 0.5 ? '✅ TRUE' : '❌ FALSE';
        await sock.sendMessage(from, { text: `🎱 *${q || 'Question'}*\n\nAnswer: *${ans}*` }, { quoted: msg });
    }
};
