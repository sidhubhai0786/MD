module.exports = {
    name: 'setbio',
    aliases: ['setstatus', 'botbio'],
    category: 'OWNER',
    description: 'Bot ka about/status change (owner)',
    async execute({ sock, msg, from, isOwner, q }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        if (!q) return sock.sendMessage(from, { text: '❌ `.setbio New bio text`' }, { quoted: msg });
        try {
            await sock.updateProfileStatus(q);
            await sock.sendMessage(from, { text: `✅ *Bio updated:*\n${q}` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ ' + (e.message || 'fail') }, { quoted: msg });
        }
    }
};
