module.exports = {
    name: 'revoke',
    aliases: ['resetlink', 'newlink'],
    category: 'GROUP',
    description: 'Group invite link reset karein (admin only)',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        try {
            await sock.groupRevokeInvite(from);
            const code = await sock.groupInviteCode(from);
            await sock.sendMessage(from, { text: `✅ *Link reset!*\nNew: https://chat.whatsapp.com/${code}` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Fail. Bot admin hona chahiye.' }, { quoted: msg });
        }
    }
};
