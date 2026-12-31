module.exports = {
    name: 'join',
    aliases: ['joingrouproup', 'groupjoin', 'gjoin'],
    category: 'GROUP',
    description: 'Group invite link se bot ko group mein join karwayein (owner/admin)',
    async execute({ sock, msg, from, isOwner, args, q }) {
        const link = (q || args.join(' ') || '').trim();

        if (!link) {
            await sock.sendMessage(from, {
                text: '❌ *Usage:* `.join <group invite link>`\n\nExample:\n`.join https://chat.whatsapp.com/XXXXXXXXXXXX`'
            }, { quoted: msg });
            return;
        }

        // Extract invite code
        let code = link;
        const match = link.match(/(?:https?:\/\/)?(?:www\.)?chat\.whatsapp\.com\/(?:invite\/)?([0-9A-Za-z]{20,})/i);
        if (match) code = match[1];
        else if (link.includes('chat.whatsapp.com/')) {
            code = link.split('chat.whatsapp.com/')[1].split('?')[0].split('/')[0];
        }

        if (!code || code.length < 15) {
            await sock.sendMessage(from, {
                text: '❌ Invalid invite link. Sahi WhatsApp group invite link do.'
            }, { quoted: msg });
            return;
        }

        try {
            await sock.sendMessage(from, { text: '⏳ *Joining group...*' }, { quoted: msg });

            const result = await sock.groupAcceptInvite(code);
            const groupId = typeof result === 'string' ? result : (result?.gid || result?.id || 'unknown');

            await sock.sendMessage(from, {
                text: `✅ *Group join successful!*\n\n🆔 Group: ${groupId}\n🔗 Code: ${code.slice(0, 8)}...`
            }, { quoted: msg });
        } catch (e) {
            console.error('[JOIN ERROR]', e);
            let errMsg = e.message || 'Unknown error';
            if (errMsg.includes('not-authorized') || errMsg.includes('forbidden')) {
                errMsg = 'Bot ko invite nahi mil raha ya already member hai / link expire.';
            } else if (errMsg.includes('rate') || errMsg.includes('too many')) {
                errMsg = 'Rate limit. Thodi der baad try karo.';
            }
            await sock.sendMessage(from, {
                text: `❌ *Join fail:* ${errMsg}`
            }, { quoted: msg });
        }
    }
};
