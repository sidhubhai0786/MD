module.exports = {
    name: 'love',
    aliases: ['lovemeter', 'ship'],
    category: 'FUN',
    description: 'Love meter / ship two names',
    async execute({ sock, msg, from, args, q }) {
        const parts = q.split(/\s+/).filter(Boolean);
        let a = parts[0] || msg.pushName || 'You';
        let b = parts[1] || 'Someone';
        if (parts.length >= 2) { a = parts[0]; b = parts.slice(1).join(' '); }
        const score = Math.floor(Math.random() * 101);
        let bar = '❤️'.repeat(Math.floor(score / 10)) + '🤍'.repeat(10 - Math.floor(score / 10));
        let verdict = score > 80 ? 'Perfect match! 💍' : score > 60 ? 'Strong vibes 🔥' : score > 40 ? 'Possible 💫' : score > 20 ? 'Friends maybe 🤝' : 'Tough luck 😅';
        await sock.sendMessage(from, {
            text: `┌── *ʟᴏᴠᴇ ᴍᴇᴛᴇʀ*\n│ ${a} 💕 ${b}\n│\n│ ${bar}\n│ *${score}%*\n│ ${verdict}\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
        }, { quoted: msg });
    }
};
