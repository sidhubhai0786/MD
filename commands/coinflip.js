module.exports = {
    name: 'coinflip',
    aliases: ['coin', 'toss'],
    category: 'FUN',
    description: 'Coin toss',
    async execute({ sock, msg, from }) {
        const r = Math.random() < 0.5 ? 'Heads 🪙' : 'Tails 🪙';
        await sock.sendMessage(from, { text: `┌── *ᴄᴏɪɴ ꜰʟɪᴘ*\n│ Result: *${r}*\n└──────────────` }, { quoted: msg });
    }
};
