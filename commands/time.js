module.exports = {
    name: 'time',
    aliases: ['clock', 'datetime', 'date'],
    category: 'PERSONAL',
    description: 'Current Pakistan time aur date',
    async execute({ sock, msg, from }) {
        const now = new Date();
        const opts = { timeZone: 'Asia/Karachi', hour12: true };
        const time = now.toLocaleTimeString('en-PK', opts);
        const date = now.toLocaleDateString('en-PK', { ...opts, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        await sock.sendMessage(from, {
            text: `🕐 *Pakistan Time*\n\n📅 ${date}\n⏰ ${time}\n🌏 Asia/Karachi`
        }, { quoted: msg });
    }
};
