const axios = require('axios');

module.exports = {
    name: 'imagine',
    aliases: ['aiimg', 'draw', 'img'],
    category: 'AI',
    description: 'AI se image banao',
    async execute({ sock, msg, from, q }) {
        if (!q) {
            await sock.sendMessage(from, { text: '┌── *ɪᴍᴀɢɪɴᴇ*\n│ Usage: `.imagine a cat in space`\n└──────────────' }, { quoted: msg });
            return;
        }
        try {
            await sock.sendMessage(from, { text: '🎨 *Image ban rahi hai...*' }, { quoted: msg });
            const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(q)}?width=1024&height=1024&nologo=true`;
            const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000 });
            await sock.sendMessage(from, {
                image: Buffer.from(data),
                caption: `🎨 *${q.slice(0, 80)}*\n└ 𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓`
            }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Image generate nahi hui. Try again.' }, { quoted: msg });
        }
    }
};
