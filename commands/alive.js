const config = require('../config');
const { getSetting } = require('../mongoStore');

module.exports = {
    name: 'alive',
    aliases: ['bot', 'online'],
    category: 'GENERAL',
    description: 'Check if bot is alive',
    async execute({ sock, msg, from }) {
        const phone = (sock.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
        const botName = await getSetting(phone, 'bot_name', config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓');
        const uptime = process.uptime();
        const h = Math.floor(uptime / 3600);
        const m = Math.floor((uptime % 3600) / 60);
        const s = Math.floor(uptime % 60);

        await sock.sendMessage(from, {
            text:
                `┌── *${botName}*\n` +
                `│ *ꜱᴛᴀᴛᴜꜱ:* ᴀʟɪᴠᴇ ✅\n` +
                `│ *ᴜᴘᴛɪᴍᴇ:* ${h}h ${m}m ${s}s\n` +
                `└ *ᴘʀᴇꜰɪx:* .`
        }, { quoted: msg });
    }
};
