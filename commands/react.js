module.exports = {
    name: 'react',
    aliases: ['re'],
    category: 'PERSONAL',
    description: 'Message pe reaction lagayein (reply + emoji)',
    async execute({ sock, msg, from, args }) {
        const ctx = msg.message?.extendedTextMessage?.contextInfo;
        if (!ctx?.stanzaId) return sock.sendMessage(from, { text: '❌ Message pe reply karke `.react ❤️`' }, { quoted: msg });
        const emoji = args[0] || '❤️';
        await sock.sendMessage(from, {
            react: { text: emoji, key: { remoteJid: from, id: ctx.stanzaId, fromMe: false, participant: ctx.participant } }
        });
    }
};
