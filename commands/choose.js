module.exports = {
    name: 'choose',
    aliases: ['pick', 'select'],
    category: 'FUN',
    description: 'Choose one option — .choose a | b | c',
    async execute({ sock, msg, from, q }) {
        const opts = q.split('|').map(s => s.trim()).filter(Boolean);
        if (opts.length < 2) {
            await sock.sendMessage(from, { text: 'Usage: `.choose tea | coffee | juice`' }, { quoted: msg });
            return;
        }
        const pick = opts[Math.floor(Math.random() * opts.length)];
        await sock.sendMessage(from, { text: `🎯 Main choose karta hoon: *${pick}*` }, { quoted: msg });
    }
};
