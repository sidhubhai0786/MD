const axios = require('axios');

module.exports = {
    name: 'ai',
    aliases: ['gpt', 'chatgpt', 'ask'],
    category: 'AI',
    description: 'AI se sawal poochho (free)',
    async execute({ sock, msg, from, q }) {
        if (!q) {
            await sock.sendMessage(from, { text: '┌── *ᴀɪ*\n│ Usage: `.ai tumhara sawal`\n└──────────────' }, { quoted: msg });
            return;
        }
        try {
            await sock.sendMessage(from, { text: '🧠 *Soch raha hoon...*' }, { quoted: msg });
            const url = `https://text.pollinations.ai/${encodeURIComponent(q)}?model=openai`;
            const { data } = await axios.get(url, { timeout: 45000, responseType: 'text', headers: { 'User-Agent': 'Mozilla/5.0' } });
            const text = typeof data === 'string' ? data : (data?.text || JSON.stringify(data));
            await sock.sendMessage(from, { text: `┌── *ᴀɪ ʀᴇᴘʟʏ*\n\n${text.slice(0, 3500)}\n\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ AI response nahi aaya. Thodi der baad try karo.' }, { quoted: msg });
        }
    }
};
