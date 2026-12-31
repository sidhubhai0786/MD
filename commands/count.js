module.exports = {
    name: 'count',
    aliases: ['wordcount', 'lettercount'],
    category: 'PERSONAL',
    description: 'Text ke words aur letters count',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.count your text here`' }, { quoted: msg });
        const words = q.trim().split(/\s+/).filter(Boolean).length;
        const chars = q.length;
        const noSpace = q.replace(/\s/g, '').length;
        await sock.sendMessage(from, {
            text: `📊 *Text Counter*\n\nWords: ${words}\nCharacters: ${chars}\nWithout spaces: ${noSpace}`
        }, { quoted: msg });
    }
};
