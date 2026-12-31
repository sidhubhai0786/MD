const axios = require('axios');
module.exports = {
    name: 'github',
    aliases: ['gh', 'git'],
    category: 'TOOLS',
    description: 'GitHub user info',
    async execute({ sock, msg, from, q }) {
        if (!q) {
            await sock.sendMessage(from, { text: 'Usage: `.github username`' }, { quoted: msg });
            return;
        }
        try {
            const { data } = await axios.get(`https://api.github.com/users/${encodeURIComponent(q.trim())}`, { timeout: 15000 });
            await sock.sendMessage(from, {
                text: `┌── *ɢɪᴛʜᴜʙ*\n│ *User:* ${data.login}\n│ *Name:* ${data.name || '-'}\n│ *Repos:* ${data.public_repos}\n│ *Followers:* ${data.followers}\n│ *Bio:* ${(data.bio || '-').slice(0, 120)}\n│ *URL:* ${data.html_url}\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(from, { text: '❌ User nahi mila.' }, { quoted: msg });
        }
    }
};
