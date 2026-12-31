module.exports = {
    name: 'lock',
    aliases: ['lockinfo', 'grouplock'],
    category: 'GROUP',
    description: 'Group info edit lock (admin only settings)',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        await sock.groupSettingUpdate(from, 'locked');
        await sock.sendMessage(from, { text: '🔒 *Group settings locked.* Sirf admins edit kar sakte hain.' }, { quoted: msg });
    }
};
