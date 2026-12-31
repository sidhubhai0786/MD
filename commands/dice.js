module.exports = {
    name: 'dice',
    aliases: ['roll'],
    category: 'FUN',
    description: 'Dice roll',
    async execute({ sock, msg, from }) {
        const n = 1 + Math.floor(Math.random() * 6);
        await sock.sendMessage(from, { text: `🎲 *ᴅɪᴄᴇ*\n\nYou rolled: *${n}*` }, { quoted: msg });
    }
};
