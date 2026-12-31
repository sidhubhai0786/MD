const axios = require('axios');
module.exports = {
    name: 'fb',
    aliases: ['facebook', 'fbdl'],
    category: 'DOWNLOAD',
    description: 'Facebook video download',
    async execute({ sock, msg, from, q }) {
        if (!q || !/(facebook|fb\.watch)/i.test(q)) {
            return sock.sendMessage(from, { text: 'Usage: `.fb https://facebook.com/...`' }, { quoted: msg });
        }
        try {
            await sock.sendMessage(from, { text: '⏳ *Facebook video fetch...*' }, { quoted: msg });
            const api = `https://fbdown.vercel.app/api?url=${encodeURIComponent(q)}`;
            const { data } = await axios.get(api, { timeout: 25000 }).catch(() => ({ data: null }));
            if (data?.hd || data?.sd) {
                await sock.sendMessage(from, {
                    video: { url: data.hd || data.sd },
                    caption: '📥 Facebook Video\n└ 𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓'
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, { text: '❌ Download link nahi mila. Public video try karo.' }, { quoted: msg });
            }
        } catch {
            await sock.sendMessage(from, { text: '❌ FB download fail.' }, { quoted: msg });
        }
    }
};
