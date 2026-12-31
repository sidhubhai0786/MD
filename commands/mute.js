module.exports = {
    name: 'mute',
    aliases: ['closegroup', 'groupclose'],
    category: 'GROUP',
    description: 'Group ko mute (announcement only) karein - admin',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        await sock.groupSettingUpdate(from, 'announcement');
        await sock.sendMessage(from, { text: '🔇 *Group muted.* Sirf admins message bhej sakte hain.' }, { quoted: msg });
    }
};
