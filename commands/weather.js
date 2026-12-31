const axios = require('axios');
module.exports = {
    name: 'weather',
    aliases: ['mausam', 'temp'],
    category: 'TOOLS',
    description: 'City ka weather',
    async execute({ sock, msg, from, q }) {
        const city = q || 'Lahore';
        try {
            const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, { timeout: 12000 });
            const c = data?.current_condition?.[0];
            const a = data?.nearest_area?.[0];
            if (!c) throw new Error('no data');
            const text =
                `┌── *ᴡᴇᴀᴛʜᴇʀ*\n` +
                `│ *City:* ${a?.areaName?.[0]?.value || city}\n` +
                `│ *Temp:* ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n` +
                `│ *Condition:* ${c.weatherDesc?.[0]?.value}\n` +
                `│ *Humidity:* ${c.humidity}%\n` +
                `│ *Wind:* ${c.windspeedKmph} km/h\n` +
                `└──────────────`;
            await sock.sendMessage(from, { text }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Weather nahi mila. City name check karo.' }, { quoted: msg });
        }
    }
};
