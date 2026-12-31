module.exports = {
    name: 'pick',
    aliases: ['randompick', 'select'],
    category: 'FUN',
    description: 'Options mein se random pick',
    async execute({ sock, msg, from, q }) {
        if (!q || !q.includes('|') && !q.includes(',')) return sock.sendMessage(from, { text: '❌ `.pick option1 | option2 | option3`' }, { quoted: msg });
        const opts = q.split(/[|,]/).map(s => s.trim()).filter(Boolean);
        const chosen = opts[Math.floor(Math.random() * opts.length)];
        await sock.sendMessage(from, { text: `🎯 *I pick:* ${chosen}` }, { quoted: msg });
    }
};
