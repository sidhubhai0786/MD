module.exports = {
    name: 'hijri',
    aliases: ['islamicdate'],
    category: 'ISLAMIC',
    description: 'Today Islamic (Hijri) date',
    async execute({ sock, msg, from }) {
        try {
            const axios = require('axios');
            const { data } = await axios.get('https://api.aladhan.com/v1/gToH', { timeout: 12000 });
            const d = data.data?.hijri;
            await sock.sendMessage(from, {
                text: `┌── *ʜɪᴊʀɪ*\n│ ${d.day} ${d.month.en} ${d.year}\n│ ${d.weekday.en}\n│ ${d.designation?.abbreviated || 'AH'}\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Hijri date load nahi hui.' }, { quoted: msg });
        }
    }
};
