module.exports = {
    name: 'say',
    aliases: ['echo', 'repeat'],
    category: 'PERSONAL',
    description: 'Bot se koi baat kehwayein',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.say Hello everyone`' }, { quoted: msg });
        await sock.sendMessage(from, { text: q });
    }
};
