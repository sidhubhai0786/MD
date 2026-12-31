const config = require('../config');
const { getSetting } = require('../mongoStore');

module.exports = {
    name: 'owner',
    aliases: ['creator', 'dev'],
    category: 'GENERAL',
    description: 'Show bot owner / developer info',
    async execute({ sock, msg, from }) {
        const phone = (sock.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
        const botName = await getSetting(phone, 'bot_name', config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓');
        const ownerName = await getSetting(phone, 'owner_name', config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕');
        const ownerNumber = String(
            await getSetting(phone, 'owner_number', config.OWNER_NUMBER || '') || config.OWNER_NUMBER || ''
        ).replace(/[^0-9]/g, '');

        await sock.sendMessage(from, {
            text:
                `┌── *${botName}*\n` +
                `│ *ᴅᴇᴠ:* ${ownerName}\n` +
                `│ *ʙᴏᴛ:* ${botName}\n` +
                (ownerNumber ? `│ *ɴᴜᴍ:* +${ownerNumber}\n` : '') +
                `└ *ᴘʀᴇꜰɪx:* .`
        }, { quoted: msg });
    }
};
