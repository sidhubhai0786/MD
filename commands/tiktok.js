const axios = require('axios');
module.exports = {
    name: 'tiktok',
    aliases: ['tt', 'ttdl'],
    category: 'DOWNLOAD',
    description: 'TikTok video download info',
    async execute({ sock, msg, from, q }) {
        if (!q || !q.includes('tiktok')) {
            return sock.sendMessage(from, { text: 'Usage: `.tiktok https://vt.tiktok.com/...`' }, { quoted: msg });
        }
        try {
            await sock.sendMessage(from, { text: '⏳ *Fetching TikTok...*' }, { quoted: msg });
            // Public scraper style
            const api = `https://tikwm.com/api/?url=${encodeURIComponent(q)}`;
            const { data } = await axios.get(api, { timeout: 20000 });
            if (data?.data?.play) {
                const d = data.data;
                await sock.sendMessage(from, {
                    video: { url: d.play },
                    caption: `🎵 ${d.title || 'TikTok'}\n👤 ${d.author?.nickname || ''}\n└ 𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓`
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, { text: '❌ Video nahi mila. Link check karo.' }, { quoted: msg });
            }
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ TikTok download fail.' }, { quoted: msg });
        }
    }
};
