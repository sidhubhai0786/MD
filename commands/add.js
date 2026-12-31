module.exports = {
    name: 'add',
    aliases: ['addmember'],
    category: 'GROUP',
    description: 'Number se member add (admin)',
    async execute({ sock, msg, from, isOwner, args }) {
        if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: '❌ Group only.' }, { quoted: msg });
        const meta = await sock.groupMetadata(from).catch(() => null);
        if (!meta) return;
        const sender = msg.key.participant || msg.key.remoteJid;
        const isAdmin = meta.participants.find(p => p.id === sender)?.admin || isOwner;
        if (!isAdmin) return sock.sendMessage(from, { text: '❌ Admin only.' }, { quoted: msg });
        const num = (args[0] || '').replace(/[^0-9]/g, '');
        if (!num || num.length < 10) return sock.sendMessage(from, { text: '❌ `.add 923001234567`' }, { quoted: msg });
        try {
            const res = await sock.groupParticipantsUpdate(from, [num + '@s.whatsapp.net'], 'add');
            await sock.sendMessage(from, { text: `✅ Add request sent for +${num}` }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Add fail. Privacy settings ya already member.' }, { quoted: msg });
        }
    }
};
