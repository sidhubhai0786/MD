const axios = require('axios');
module.exports = {
    name: 'quote',
    aliases: ['quotes', 'shayari'],
    category: 'FUN',
    description: 'Random quote / shayari',
    async execute({ sock, msg, from }) {
        const local = [
            'Zindagi ek kitab ki tarah hai — har din naya page.',
            'Kamyabi unhi ko milti hai jo thakne ke baad bhi chalte rehte hain.',
            'Khud par yakeen rakho, baaki sab apne aap ho jayega.',
            'Muskurao, duniya muskurati hai.'
        ];
        try {
            const { data } = await axios.get('https://api.quotable.io/random', { timeout: 8000 });
            const t = data?.content ? `"${data.content}"\n— ${data.author}` : local[Math.floor(Math.random()*local.length)];
            await sock.sendMessage(from, { text: `✨ *ǫᴜᴏᴛᴇ*\n\n${t}` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: `✨ *ǫᴜᴏᴛᴇ*\n\n${local[Math.floor(Math.random()*local.length)]}` }, { quoted: msg });
        }
    }
};
