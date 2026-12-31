const { getSetting } = require('../mongoStore');
module.exports = {
    name: 'antilinkstatus',
    aliases: ['alink', 'linkstatus'],
    category: 'GROUP',
    description: 'Current antilink status check',
    async execute({ sock, msg, from }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
        const phone = (sock.user?.id || '').split(':')[0].replace(/[^0-9]/g, '');
        const status = await getSetting(phone, 'antilink', 'off');
        await sock.sendMessage(from, { text: `🔗 *Antilink:* ${status.toUpperCase()}\n\nChange: \`.set antilink on/off\`` }, { quoted: msg });
    }
};
