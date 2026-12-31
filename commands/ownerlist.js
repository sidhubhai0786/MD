const config = require('../config');
const { getSetting } = require('../mongoStore');

module.exports = {
    name: 'ownerlist',
    aliases: ['owners'],
    category: 'OWNER',
    description: 'Show owner number',
    async execute({ sock, msg, from }) {
        const phone = (sock.user?.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
        const ownerName = await getSetting(phone, 'owner_name', config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕');
        const num = String(
            await getSetting(phone, 'owner_number', config.OWNER_NUMBER || '923018787786') || config.OWNER_NUMBER || '923018787786'
        ).replace(/[^0-9]/g, '');
        await sock.sendMessage(from, {
            text: `👑 *Owner*\n\n👤 ${ownerName}\n+${num}\nhttps://wa.me/${num}`
        }, { quoted: msg });
    }
};
