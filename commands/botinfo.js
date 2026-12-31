const config = require('../config');
const { getSetting } = require('../mongoStore');

module.exports = {
    name: 'botinfo',
    aliases: ['info', 'about'],
    category: 'GENERAL',
    description: 'Bot information',
    async execute({ sock, msg, from, commands }) {
        const phone = (sock.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
        const botName = await getSetting(phone, 'bot_name', config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓');
        const ownerName = await getSetting(phone, 'owner_name', config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕');
        const uptime = process.uptime();
        const h = Math.floor(uptime / 3600);
        const m = Math.floor((uptime % 3600) / 60);
        const s = Math.floor(uptime % 60);
        const count = commands ? commands.size : 0;
        await sock.sendMessage(from, {
            text:
                `┌── *${botName}*\n` +
                `│ 👑 Owner: ${ownerName}\n` +
                `│ ⏱ Uptime: ${h}h ${m}m ${s}s\n` +
                `│ 📊 Commands: ${count}\n` +
                `│ 🔧 Prefix: .\n` +
                `│ 💾 Storage: Local + GitHub\n` +
                `└ *Always online after connect*`
        }, { quoted: msg });
    }
};
