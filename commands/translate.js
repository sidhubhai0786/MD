const axios = require('axios');
module.exports = {
    name: 'translate',
    aliases: ['tr', 'trans'],
    category: 'TOOLS',
    description: 'Translate text (to English by default)',
    async execute({ sock, msg, from, q, args }) {
        if (!q) return sock.sendMessage(from, { text: 'Usage: `.translate hello` or `.tr ur hello`' }, { quoted: msg });
        let to = 'en';
        let text = q;
        if (args[0] && args[0].length <= 3 && args.length > 1) {
            to = args[0];
            text = args.slice(1).join(' ');
        }
        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(text)}`;
            const { data } = await axios.get(url, { timeout: 12000 });
            const out = Array.isArray(data?.[0]) ? data[0].map(x => x[0]).join('') : '';
            await sock.sendMessage(from, { text: `🌐 *Translate → ${to}*\n\n${out || 'No result'}` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Translate fail.' }, { quoted: msg });
        }
    }
};
