module.exports = {
    name: 'promoteall',
    aliases: ['adminall'],
    category: 'GROUP',
    description: 'Mentioned users ko promote (admin)',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (!mentioned.length) return sock.sendMessage(from, { text: '❌ `.promoteall @user1 @user2`' }, { quoted: msg });
        await sock.groupParticipantsUpdate(from, mentioned, 'promote');
        await sock.sendMessage(from, { text: `✅ Promoted ${mentioned.length} member(s).`, mentions: mentioned }, { quoted: msg });
    }
};
