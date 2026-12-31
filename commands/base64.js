module.exports = {
    name: 'base64',
    aliases: ['b64', 'base64enc'],
    category: 'TOOLS',
    description: 'Encode/decode base64 — .base64 enc|dec text',
    async execute({ sock, msg, from, args, q }) {
        const mode = (args[0] || '').toLowerCase();
        const text = args.slice(1).join(' ') || q.replace(/^(enc|dec|encode|decode)\s+/i, '');
        if (!mode || !text) {
            await sock.sendMessage(from, { text: 'Usage:\n`.base64 enc hello`\n`.base64 dec aGVsbG8=`' }, { quoted: msg });
            return;
        }
        try {
            if (['enc', 'encode', 'e'].includes(mode)) {
                const out = Buffer.from(text, 'utf8').toString('base64');
                await sock.sendMessage(from, { text: `🔐 *Encoded:*\n\`\`\`${out}\`\`\`` }, { quoted: msg });
            } else {
                const out = Buffer.from(text, 'base64').toString('utf8');
                await sock.sendMessage(from, { text: `🔓 *Decoded:*\n\`\`\`${out}\`\`\`` }, { quoted: msg });
            }
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ Failed' }, { quoted: msg });
        }
    }
};
