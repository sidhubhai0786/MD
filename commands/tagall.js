module.exports = {
    name: 'tagall',
    aliases: ['all', 'mentionall', 'tag'],
    category: 'GROUP',
    description: 'Group ke sab members ko tag karo',
    async execute({ sock, msg, from, q, isOwner }) {
        if (!from.endsWith('@g.us')) {
            await sock.sendMessage(from, { text: '❌ Ye command sirf group mein chalti hai.' }, { quoted: msg });
            return;
        }
        try {
            const meta = await sock.groupMetadata(from);
            const participants = meta.participants || [];
            const text = q || '📢 *Attention everyone!*';
            let mentions = [];
            let body = `┌── *ᴛᴀɢᴀʟʟ*\n│ ${text}\n│\n`;
            for (const p of participants) {
                const jid = p.id || p;
                mentions.push(jid);
                body += `│ @${String(jid).split('@')[0]}\n`;
            }
            body += '└──────────────';
            await sock.sendMessage(from, { text: body, mentions }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Tagall fail: ' + e.message }, { quoted: msg });
        }
    }
};
