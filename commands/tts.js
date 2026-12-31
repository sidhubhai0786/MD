const axios = require('axios');
module.exports = {
    name: 'tts',
    aliases: ['say', 'speak'],
    category: 'TOOLS',
    description: 'Text to speech (voice note)',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: 'Usage: `.tts Hello world`' }, { quoted: msg });
        try {
            const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q.slice(0, 200))}&tl=en&client=tw-ob`;
            const { data } = await axios.get(url, {
                responseType: 'arraybuffer',
                timeout: 15000,
                headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            await sock.sendMessage(from, {
                audio: Buffer.from(data),
                mimetype: 'audio/mp4',
                ptt: true
            }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ TTS fail.' }, { quoted: msg });
        }
    }
};
