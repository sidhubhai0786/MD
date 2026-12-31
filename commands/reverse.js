module.exports = {
    name: 'reverse',
    aliases: ['rev'],
    category: 'PERSONAL',
    description: 'Text reverse karein',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.reverse hello`' }, { quoted: msg });
        await sock.sendMessage(from, { text: q.split('').reverse().join('') }, { quoted: msg });
    }
};
