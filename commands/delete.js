module.exports = {
    name: 'delete',
    aliases: ['del', 'd'],
    category: 'GROUP',
    description: 'Bot ke message ko delete karo (reply)',
    async execute({ sock, msg, from }) {
        try {
            const ctx = msg.message?.extendedTextMessage?.contextInfo;
            if (!ctx?.stanzaId) {
                await sock.sendMessage(from, { text: 'Bot ke message pe reply karke `.delete` likho.' }, { quoted: msg });
                return;
            }
            await sock.sendMessage(from, {
                delete: {
                    remoteJid: from,
                    fromMe: true,
                    id: ctx.stanzaId,
                    participant: ctx.participant
                }
            });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Delete fail (sirf bot ke messages).' }, { quoted: msg });
        }
    }
};
