const axios = require('axios');
module.exports = {
    name: 'play',
    aliases: ['song', 'ytplay'],
    category: 'DOWNLOAD',
    description: 'YouTube se audio search + link',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: 'Usage: `.play song name`' }, { quoted: msg });
        try {
            await sock.sendMessage(from, { text: '🔍 *Searching...*' }, { quoted: msg });
            // Use a lightweight search endpoint
            const searchUrl = `https://yt-api.p.rapidapi.com/search?query=${encodeURIComponent(q)}`;
            // Fallback: provide YouTube search link if API unavailable
            let text =
                `┌── *ᴘʟᴀʏ*\n` +
                `│ Query: ${q}\n` +
                `│ Search: https://www.youtube.com/results?search_query=${encodeURIComponent(q)}\n` +
                `│\n│ Direct download ke liye yt-dlp server lagana hoga.\n` +
                `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`;
            try {
                const { data } = await axios.get(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, {
                    timeout: 10000,
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                });
                const m = String(data).match(/\/watch\?v=([a-zA-Z0-9_-]{11})/);
                if (m) {
                    text =
                        `┌── *ᴘʟᴀʏ*\n` +
                        `│ *Query:* ${q}\n` +
                        `│ *Video:* https://youtu.be/${m[1]}\n` +
                        `│ Open karke download karo\n` +
                        `└──────────────`;
                }
            } catch (_) {}
            await sock.sendMessage(from, { text }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Search fail.' }, { quoted: msg });
        }
    }
};
