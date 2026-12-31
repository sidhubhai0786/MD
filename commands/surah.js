const axios = require('axios');
module.exports = {
    name: 'surah',
    aliases: ['quran'],
    category: 'ISLAMIC',
    description: 'Quran surah info — .surah 1',
    async execute({ sock, msg, from, args }) {
        const n = parseInt(args[0] || '1', 10);
        if (!n || n < 1 || n > 114) {
            await sock.sendMessage(from, { text: 'Usage: `.surah 1` (1-114)' }, { quoted: msg });
            return;
        }
        try {
            const { data } = await axios.get(`https://api.alquran.cloud/v1/surah/${n}`, { timeout: 15000 });
            const s = data.data;
            await sock.sendMessage(from, {
                text: `┌── *ꜱᴜʀᴀʜ*\n│ *${s.englishName}* (${s.name})\n│ *No:* ${s.number}\n│ *Ayahs:* ${s.numberOfAyahs}\n│ *Revelation:* ${s.revelationType}\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Surah load fail.' }, { quoted: msg });
        }
    }
};
