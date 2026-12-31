const axios = require('axios');

module.exports = {
    name: 'githubstalk',
    aliases: ['ghstalk', 'gitstalk', 'gstalk', 'githubuser'],
    category: 'STALK',
    description: 'GitHub user stalk — profile, repos, followers',
    async execute({ sock, msg, from, args, q }) {
        const user = (q || args.join(' ') || '').trim().replace(/^@/, '').split('/')[0];
        if (!user) {
            await sock.sendMessage(from, {
                text:
                    `┌── *ɢɪᴛʜᴜʙ ꜱᴛᴀʟᴋ*\n` +
                    `│ Usage:\n` +
                    `│ .githubstalk username\n` +
                    `│ .ghstalk torvalds\n` +
                    `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
            return;
        }

        try {
            await sock.sendMessage(from, { text: '⏳ *GitHub profile load ho rahi hai...*' }, { quoted: msg });

            const url = `https://apis.davidcyriltech.my.id/githubStalk?user=${encodeURIComponent(user)}`;
            const { data } = await axios.get(url, {
                timeout: 25000,
                headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' }
            });

            if (!data || (!data.username && !data.nickname && data.error)) {
                await sock.sendMessage(from, {
                    text:
                        `┌── *ɢɪᴛʜᴜʙ ꜱᴛᴀʟᴋ*\n` +
                        `│ ❌ User nahi mila\n` +
                        `│ Query: ${user}\n` +
                        `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
                }, { quoted: msg });
                return;
            }

            const username = data.username || user;
            const nickname = data.nickname || '—';
            const bio = data.bio ? String(data.bio).slice(0, 160) : '—';
            const id = data.id != null ? data.id : '—';
            const type = data.type || 'User';
            const location = data.location || '—';
            const repos = data.public_repositories != null ? data.public_repositories : '—';
            const followers = data.followers != null ? data.followers : '—';
            const following = data.following != null ? data.following : '—';
            const profileUrl = data.url || `https://github.com/${username}`;
            const pic = data.profile_pic || null;
            const created = data.created_at ? String(data.created_at).slice(0, 10) : '—';
            const updated = data.updated_at ? String(data.updated_at).slice(0, 10) : '—';

            const text =
                `┌── *ɢɪᴛʜᴜʙ ꜱᴛᴀʟᴋ*\n` +
                `│ 👤 *User:* ${username}\n` +
                `│ 🏷️ *Name:* ${nickname}\n` +
                `│ 🆔 *ID:* ${id}\n` +
                `│ 📂 *Type:* ${type}\n` +
                `│ 📍 *Location:* ${location}\n` +
                `│ 📝 *Bio:* ${bio}\n` +
                `│ 📦 *Repos:* ${repos}\n` +
                `│ 👥 *Followers:* ${followers}\n` +
                `│ ➕ *Following:* ${following}\n` +
                `│ 📅 *Created:* ${created}\n` +
                `│ 🔄 *Updated:* ${updated}\n` +
                `│ 🔗 ${profileUrl}\n` +
                `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`;

            if (pic) {
                try {
                    await sock.sendMessage(from, {
                        image: { url: pic },
                        caption: text
                    }, { quoted: msg });
                    return;
                } catch (_) {}
            }

            await sock.sendMessage(from, { text }, { quoted: msg });
        } catch (e) {
            console.error('[githubstalk]', e.message);
            await sock.sendMessage(from, {
                text:
                    `┌── *ɢɪᴛʜᴜʙ ꜱᴛᴀʟᴋ*\n` +
                    `│ ❌ Fetch fail\n` +
                    `│ ${String(e.message || 'error').slice(0, 80)}\n` +
                    `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
        }
    }
};
