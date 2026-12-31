module.exports = {
    name: 'clearall',
    aliases: ['clearchat'],
    category: 'OWNER',
    description: 'Chat clear request (limited)',
    async execute({ sock, msg, from, isOwner }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        await sock.sendMessage(from, { text: '🧹 Clear chat feature limited by WhatsApp. Manually clear from app.' }, { quoted: msg });
    }
};
