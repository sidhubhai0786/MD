const warns = new Map(); // simple in-memory
module.exports = {
    name: 'warn',
    aliases: ['warning'],
    category: 'GROUP',
    description: 'Member ko warn karein (admin only)',
    async execute({ sock, msg, from, isOwner, args }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Sirf group mein.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        const target = mentioned[0] || (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
        if (!target) return sock.sendMessage(from, { text: '❌ Usage: `.warn @user` ya reply karke.' }, { quoted: msg });
        const key = from + '|' + target;
        const count = (warns.get(key) || 0) + 1;
        warns.set(key, count);
        await sock.sendMessage(from, {
            text: `⚠️ *Warning* ${count}/3\n@${target.split('@')[0]}\n\n_3 warnings par kick ho sakta hai._`,
            mentions: [target]
        }, { quoted: msg });
        if (count >= 3) {
            try {
                await sock.groupParticipantsUpdate(from, [target], 'remove');
                warns.delete(key);
                await sock.sendMessage(from, { text: `🚫 @${target.split('@')[0]} 3 warnings ki wajah se kick.`, mentions: [target] });
            } catch (_) {}
        }
    }
};
