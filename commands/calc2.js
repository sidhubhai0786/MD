module.exports = {
    name: 'math',
    aliases: ['calculate', 'calculator'],
    category: 'PERSONAL',
    description: 'Simple math calculator',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.math 2+2*5`' }, { quoted: msg });
        try {
            // Safe eval for basic math
            const expr = q.replace(/[^0-9+\-*/().%\s]/g, '');
            const result = Function('"use strict"; return (' + expr + ')')();
            await sock.sendMessage(from, { text: `🧮 *Calculator*\n\n${q} = *${result}*` }, { quoted: msg });
        } catch {
            await sock.sendMessage(from, { text: '❌ Invalid expression.' }, { quoted: msg });
        }
    }
};
