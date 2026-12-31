module.exports = {
    name: 'invite',
    aliases: ['link', 'grouplink', 'glink'],
    category: 'GROUP',
    description: 'Group invite link nikalein (admin only)',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        try {
            const code = await sock.groupInviteCode(from);
            await sock.sendMessage(from, { text: `🔗 *Group Invite Link:*\nhttps://chat.whatsapp.com/${code}` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Link nahi mil saka. Bot admin hona chahiye.' }, { quoted: msg });
        }
    }
};
