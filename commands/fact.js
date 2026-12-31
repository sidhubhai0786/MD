const axios = require('axios');
module.exports = {
    name: 'fact',
    aliases: ['randomfact'],
    category: 'FUN',
    description: 'Random interesting fact',
    async execute({ sock, msg, from }) {
        try {
            const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random', { timeout: 12000 });
            await sock.sendMessage(from, { text: `💡 *Fact*\n\n${data.text || data}` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Fact load nahi hua.' }, { quoted: msg });
        }
    }
};
