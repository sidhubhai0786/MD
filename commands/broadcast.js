module.exports = {
    name: 'broadcast',
    aliases: ['bc', 'bcgroup'],
    category: 'OWNER',
    description: 'Saare groups mein message bhejein (owner)',
    async execute({ sock, msg, from, isOwner, q }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        if (!q) return sock.sendMessage(from, { text: '❌ `.broadcast Your message`' }, { quoted: msg });
        const chats = await sock.groupFetchAllParticipating().catch(() => ({}));
        const groups = Object.keys(chats);
        let success = 0;
        await sock.sendMessage(from, { text: `📢 Broadcasting to ${groups.length} groups...` }, { quoted: msg });
        for (const g of groups) {
            try {
                await sock.sendMessage(g, { text: `📢 *Broadcast*\n\n${q}` });
                success++;
                await new Promise(r => setTimeout(r, 800));
            } catch (_) {}
        }
        await sock.sendMessage(from, { text: `✅ Broadcast done: ${success}/${groups.length}` }, { quoted: msg });
    }
};
