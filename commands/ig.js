const axios = require('axios');
module.exports = {
    name: 'ig',
    aliases: ['instagram', 'igdl'],
    category: 'DOWNLOAD',
    description: 'Instagram media download',
    async execute({ sock, msg, from, q }) {
        if (!q || !/instagram\.com/i.test(q)) {
            return sock.sendMessage(from, { text: 'Usage: `.ig https://instagram.com/p/...`' }, { quoted: msg });
        }
        try {
            await sock.sendMessage(from, { text: '⏳ *Instagram fetch...*' }, { quoted: msg });
            const api = `https://igdownloader.app/api/ajaxSearch`;
            // Many free IG APIs are unstable; give helpful fallback
            await sock.sendMessage(from, {
                text:
                    `┌── *ɪɴꜱᴛᴀɢʀᴀᴍ*\n` +
                    `│ Link: ${q}\n` +
                    `│ Public post open karke save karo.\n` +
                    `│ Ya stable API key add karke full DL enable kar sakte ho.\n` +
                    `└──────────────`
            }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ IG fail.' }, { quoted: msg });
        }
    }
};
