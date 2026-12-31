module.exports = {
    name: 'calc',
    aliases: ['calculate', 'math'],
    category: 'TOOLS',
    description: 'Simple calculator',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: 'Usage: `.calc 2+2*5`' }, { quoted: msg });
        try {
            const safe = q.replace(/[^0-9+\-*/().%\s]/g, '');
            // eslint-disable-next-line no-new-func
            const result = Function(`"use strict"; return (${safe})`)();
            await sock.sendMessage(from, { text: `🧮 *${q}* = *${result}*` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Invalid expression.' }, { quoted: msg });
        }
    }
};
