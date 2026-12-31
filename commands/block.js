module.exports = {
    name: 'block',
    aliases: ['blok'],
    category: 'OWNER',
    description: 'User ko block karein (owner)',
    async execute({ sock, msg, from, isOwner, args }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        let target = mentioned[0];
        if (!target && args[0]) target = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        if (!target) return sock.sendMessage(from, { text: '❌ `.block @user` ya number' }, { quoted: msg });
        await sock.updateBlockStatus(target, 'block');
        await sock.sendMessage(from, { text: `🚫 Blocked @${target.split('@')[0]}`, mentions: [target] }, { quoted: msg });
    }
};
