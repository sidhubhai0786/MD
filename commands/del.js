module.exports = {
    name: 'del',
    aliases: ['delete', 'd'],
    category: 'GROUP',
    description: 'Bot ka message delete (reply)',
    async execute({ sock, msg, from, isOwner }) {
        const ctx = msg.message?.extendedTextMessage?.contextInfo;
        if (!ctx?.stanzaId) return sock.sendMessage(from, { text: '❌ Bot ke message pe reply karke `.del`' }, { quoted: msg });
        try {
            await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: true, id: ctx.stanzaId, participant: ctx.participant } });
        } catch {
            await sock.sendMessage(from, { text: '❌ Delete nahi hua.' }, { quoted: msg });
        }
    }
};
