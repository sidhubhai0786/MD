module.exports = {
    name: 'jid',
    aliases: ['id', 'chatid', 'getid'],
    category: 'TOOLS',
    description: 'Current chat / user / group JID dikhayein',
    async execute({ sock, msg, from, sender }) {
        const isGroup = from.endsWith('@g.us');
        const senderJid = sender || msg.key.participant || msg.key.remoteJid;

        let text = `┌── *ᴊɪᴅ ɪɴꜰᴏ*\n`;
        text += `│ *Chat JID:*\n│ ${from}\n`;
        if (isGroup) {
            text += `│ *Your JID:*\n│ ${senderJid}\n`;
            try {
                const meta = await sock.groupMetadata(from);
                text += `│ *Group:* ${meta.subject || 'Unknown'}\n`;
                text += `│ *Members:* ${meta.participants?.length || '?'}\n`;
            } catch (_) {}
        } else {
            text += `│ *Type:* Private Chat\n`;
        }
        text += `└──────────────`;

        await sock.sendMessage(from, { text }, { quoted: msg });
    }
};
