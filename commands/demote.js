module.exports = {
    name: 'demote',
    aliases: ['unadmin'],
    category: 'GROUP',
    description: 'Admin se hataein',
    async execute({ sock, msg, from, isOwner }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        const ctx = msg.message?.extendedTextMessage?.contextInfo;
        let target = mentioned[0] || ctx?.participant;
        if (!target) return sock.sendMessage(from, { text: '❌ `.demote @user`' }, { quoted: msg });
        await sock.groupParticipantsUpdate(from, [target], 'demote');
        await sock.sendMessage(from, { text: `✅ @${target.split('@')[0]} demote ho gaya.`, mentions: [target] }, { quoted: msg });
    }
};
