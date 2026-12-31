const axios = require('axios');
module.exports = {
    name: 'define',
    aliases: ['dict', 'meaning'],
    category: 'TOOLS',
    description: 'Word meaning (dictionary)',
    async execute({ sock, msg, from, q }) {
        if (!q) {
            await sock.sendMessage(from, { text: 'Usage: `.define hello`' }, { quoted: msg });
            return;
        }
        try {
            const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q)}`, { timeout: 15000 });
            const entry = data[0];
            const mean = entry.meanings?.[0]?.definitions?.[0]?.definition || 'N/A';
            const example = entry.meanings?.[0]?.definitions?.[0]?.example || '';
            await sock.sendMessage(from, {
                text: `┌── *ᴅɪᴄᴛɪᴏɴᴀʀʏ*\n│ *Word:* ${entry.word}\n│ *Meaning:* ${mean}\n${example ? `│ *Example:* ${example}\n` : ''}└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Meaning nahi mili.' }, { quoted: msg });
        }
    }
};
