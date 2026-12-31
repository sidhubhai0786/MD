module.exports = {
    name: 'rps',
    aliases: ['rockpaper'],
    category: 'GAMES',
    description: 'Rock Paper Scissors — .rps rock|paper|scissors',
    async execute({ sock, msg, from, args }) {
        const choices = ['rock', 'paper', 'scissors'];
        const user = (args[0] || '').toLowerCase();
        if (!choices.includes(user)) {
            await sock.sendMessage(from, { text: 'Usage: `.rps rock` / `paper` / `scissors`' }, { quoted: msg });
            return;
        }
        const bot = choices[Math.floor(Math.random() * 3)];
        let result = 'Draw 🤝';
        if (user === 'rock' && bot === 'scissors') result = 'You win! 🎉';
        if (user === 'paper' && bot === 'rock') result = 'You win! 🎉';
        if (user === 'scissors' && bot === 'paper') result = 'You win! 🎉';
        if (user === 'rock' && bot === 'paper') result = 'Bot wins 😈';
        if (user === 'paper' && bot === 'scissors') result = 'Bot wins 😈';
        if (user === 'scissors' && bot === 'rock') result = 'Bot wins 😈';
        await sock.sendMessage(from, {
            text: `┌── *ʀᴘꜱ*\n│ You: *${user}*\n│ Bot: *${bot}*\n│ ${result}\n└──────────────`
        }, { quoted: msg });
    }
};
