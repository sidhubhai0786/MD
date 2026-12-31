module.exports = {
    name: 'tagme',
    aliases: ['mentionme'],
    category: 'GROUP',
    description: 'Khud ko tag karwaein',
    async execute({ sock, msg, from, sender }) {
        const jid = sender || msg.key.participant || msg.key.remoteJid;
        await sock.sendMessage(from, { text: `👋 Hello @${jid.split('@')[0]}!`, mentions: [jid] }, { quoted: msg });
    }
};
