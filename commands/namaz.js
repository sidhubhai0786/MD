const axios = require('axios');
module.exports = {
    name: 'namaz',
    aliases: ['prayer', 'salah', 'namaztime'],
    category: 'ISLAMIC',
    description: 'Namaz timings by city',
    async execute({ sock, msg, from, q }) {
        const city = q || 'Lahore';
        try {
            const { data } = await axios.get(
                `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Pakistan&method=1`,
                { timeout: 12000 }
            );
            const t = data?.data?.timings;
            if (!t) throw new Error('no');
            const text =
                `┌── *ɴᴀᴍᴀᴢ ᴛɪᴍᴇꜱ*\n` +
                `│ *City:* ${city}\n` +
                `│ Fajr: ${t.Fajr}\n` +
                `│ Dhuhr: ${t.Dhuhr}\n` +
                `│ Asr: ${t.Asr}\n` +
                `│ Maghrib: ${t.Maghrib}\n` +
                `│ Isha: ${t.Isha}\n` +
                `└──────────────`;
            await sock.sendMessage(from, { text }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Timings nahi mili.' }, { quoted: msg });
        }
    }
};
