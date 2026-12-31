module.exports = {
    name: 'binary',
    aliases: ['tobinary', 'bin'],
    category: 'PERSONAL',
    description: 'Text ko binary mein convert',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.binary hello`' }, { quoted: msg });
        const bin = q.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
        await sock.sendMessage(from, { text: `💻 *Binary*\n\n${bin}` }, { quoted: msg });
    }
};
