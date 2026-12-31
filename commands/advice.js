const axios = require('axios');
module.exports = {
    name: 'advice',
    aliases: ['tip'],
    category: 'FUN',
    description: 'Random advice',
    async execute({ sock, msg, from }) {
        try {
            const { data } = await axios.get('https://api.adviceslip.com/advice', { timeout: 12000 });
            await sock.sendMessage(from, { text: `💬 *Advice*\n\n${data.slip?.advice || 'Stay positive.'}` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: 'Stay consistent and keep learning. 💪' }, { quoted: msg });
        }
    }
};
