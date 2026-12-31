const crypto = require('crypto');
module.exports = {
    name: 'uuid',
    aliases: ['guid'],
    category: 'TOOLS',
    description: 'Generate UUID',
    async execute({ sock, msg, from }) {
        await sock.sendMessage(from, { text: `🆔 *UUID*\n\`${crypto.randomUUID()}\`` }, { quoted: msg });
    }
};
