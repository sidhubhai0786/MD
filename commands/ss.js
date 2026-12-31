const axios = require('axios');
module.exports = {
    name: 'ss',
    aliases: ['screenshot', 'webss'],
    category: 'TOOLS',
    description: 'Website ka screenshot',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: 'Usage: `.ss https://google.com`' }, { quoted: msg });
        let url = q.trim();
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
        try {
            await sock.sendMessage(from, { text: '📸 *Screenshot le raha hoon...*' }, { quoted: msg });
            const api = `https://image.thum.io/get/fullpage/${encodeURIComponent(url)}`;
            const { data } = await axios.get(api, { responseType: 'arraybuffer', timeout: 30000 });
            await sock.sendMessage(from, { image: Buffer.from(data), caption: `🔗 ${url}` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Screenshot fail.' }, { quoted: msg });
        }
    }
};
