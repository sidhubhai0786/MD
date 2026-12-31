module.exports = {
    name: 'short',
    aliases: ['shorturl', 'tinyurl'],
    category: 'PERSONAL',
    description: 'URL short karein',
    async execute({ sock, msg, from, q }) {
        if (!q || !q.startsWith('http')) return sock.sendMessage(from, { text: '❌ `.short https://example.com`' }, { quoted: msg });
        try {
            const axios = require('axios');
            const res = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(q)}`);
            await sock.sendMessage(from, { text: `🔗 *Short URL*\n\n${res.data}` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Shorten fail.' }, { quoted: msg });
        }
    }
};
