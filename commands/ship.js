module.exports = {
    name: 'ship',
    aliases: ['match', 'lovepercent', 'compatibility'],
    category: 'FUN',
    description: 'Do logon ka love/ship percentage nikalein',
    async execute({ sock, msg, from, args, q }) {
        let name1 = '';
        let name2 = '';

        // Mentions support
        const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (mentions.length >= 2) {
            name1 = '@' + mentions[0].split('@')[0];
            name2 = '@' + mentions[1].split('@')[0];
        } else if (mentions.length === 1 && args.length) {
            name1 = '@' + mentions[0].split('@')[0];
            name2 = args.filter(a => !a.startsWith('@')).join(' ') || 'Someone';
        } else {
            const parts = (q || '').split(/[|&+,]/).map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
                name1 = parts[0];
                name2 = parts[1];
            } else if (args.length >= 2) {
                name1 = args[0];
                name2 = args.slice(1).join(' ');
            }
        }

        if (!name1 || !name2) {
            await sock.sendMessage(from, {
                text: '💘 *SHIP / LOVE MATCH*\n\n*Usage:*\n`.ship Name1 | Name2`\n`.ship @user1 @user2`\n\nExample:\n`.ship Ali | Sara`'
            }, { quoted: msg });
            return;
        }

        // Deterministic-ish percent based on names
        const str = (name1 + name2).toLowerCase().replace(/[^a-z0-9]/g, '');
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        const percent = Math.abs(hash % 101);

        let emoji = '💔';
        let comment = 'Koi chance nahi...';
        if (percent >= 90) { emoji = '💖🔥'; comment = 'Perfect match! Shadi pakki!'; }
        else if (percent >= 75) { emoji = '💕'; comment = 'Bohot zabardast chemistry!'; }
        else if (percent >= 60) { emoji = '💘'; comment = 'Achha match hai, try karo!'; }
        else if (percent >= 40) { emoji = '💛'; comment = 'Average... thoda effort chahiye.'; }
        else if (percent >= 20) { emoji = '💙'; comment = 'Dosti better rahegi shayad.'; }

        const barLen = 10;
        const filled = Math.round((percent / 100) * barLen);
        const bar = '█'.repeat(filled) + '░'.repeat(barLen - filled);

        await sock.sendMessage(from, {
            text:
                `┌── *ꜱʜɪᴘ ᴍᴀᴛᴄʜ* ${emoji}\n` +
                `│\n` +
                `│ ${name1}\n` +
                `│     ➕\n` +
                `│ ${name2}\n` +
                `│\n` +
                `│ *Love:* ${percent}%\n` +
                `│ [${bar}]\n` +
                `│\n` +
                `│ ${comment}\n` +
                `└──────────────`,
            mentions: mentions.length ? mentions : undefined
        }, { quoted: msg });
    }
};
