module.exports = {
    name: 'unblock',
    aliases: ['unblok'],
    category: 'OWNER',
    description: 'User ko unblock (owner)',
    async execute({ sock, msg, from, isOwner, args }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        let target = mentioned[0];
        if (!target && args[0]) target = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        if (!target) return sock.sendMessage(from, { text: '❌ `.unblock @user`' }, { quoted: msg });
        await sock.updateBlockStatus(target, 'unblock');
        await sock.sendMessage(from, { text: `✅ Unblocked @${target.split('@')[0]}`, mentions: [target] }, { quoted: msg });
    }
};
