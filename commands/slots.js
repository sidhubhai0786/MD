module.exports = {
    name: 'slots',
    aliases: ['slot', 'jackpot'],
    category: 'GAMES',
    description: 'Slot machine game',
    async execute({ sock, msg, from }) {
        const icons = ['🍒', '🍋', '🍇', '🔔', '⭐', '💎', '7️⃣'];
        const a = icons[Math.floor(Math.random() * icons.length)];
        const b = icons[Math.floor(Math.random() * icons.length)];
        const c = icons[Math.floor(Math.random() * icons.length)];
        const win = a === b && b === c;
        await sock.sendMessage(from, {
            text: `🎰 *ꜱʟᴏᴛꜱ*\n\n│ ${a} | ${b} | ${c} │\n\n${win ? '🎉 JACKPOT! You won!' : '😔 Try again...'}`
        }, { quoted: msg });
    }
};
