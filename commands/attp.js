const axios = require('axios');
module.exports = {
    name: 'attp',
    aliases: ['textsticker'],
    category: 'TOOLS',
    description: 'Text se animated sticker',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: 'Usage: `.attp Hello`' }, { quoted: msg });
        try {
            const url = `https://api.xteam.xyz/attp?file&text=${encodeURIComponent(q.slice(0, 40))}`;
            // fallback simple
            await sock.sendMessage(from, { text: `✨ Text: *${q}*\n(Full attp ke liye external sticker API key chahiye — abhi text confirm.)` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ ATTP fail.' }, { quoted: msg });
        }
    }
};
