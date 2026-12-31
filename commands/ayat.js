const axios = require('axios');
module.exports = {
    name: 'ayat',
    aliases: ['quran', 'ayah'],
    category: 'ISLAMIC',
    description: 'Random Quran ayat',
    async execute({ sock, msg, from }) {
        try {
            const n = 1 + Math.floor(Math.random() * 6236);
            const { data } = await axios.get(`https://api.alquran.cloud/v1/ayah/${n}/en.asad`, { timeout: 10000 });
            const a = data?.data;
            const text =
                `┌── *ǫᴜʀᴀɴ*\n` +
                `│ ${a?.surah?.englishName} ${a?.numberInSurah}\n` +
                `│\n│ ${a?.text}\n` +
                `└──────────────`;
            await sock.sendMessage(from, { text }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Ayat load nahi hui.' }, { quoted: msg });
        }
    }
};
