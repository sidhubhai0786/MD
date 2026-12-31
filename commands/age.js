module.exports = {
    name: 'age',
    aliases: ['umr'],
    category: 'TOOLS',
    description: 'Age calculate from birth year or date',
    async execute({ sock, msg, from, q }) {
        if (!q) {
            await sock.sendMessage(from, { text: '┌── *ᴀɢᴇ*\n│ Usage: `.age 2000` ya `.age 15-08-2000`\n└──────────────' }, { quoted: msg });
            return;
        }
        let birth;
        if (/^\d{4}$/.test(q.trim())) birth = new Date(Number(q), 0, 1);
        else {
            const m = q.trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
            if (m) birth = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
            else birth = new Date(q);
        }
        if (isNaN(birth.getTime())) {
            await sock.sendMessage(from, { text: '❌ Invalid date/year' }, { quoted: msg });
            return;
        }
        const now = new Date();
        let years = now.getFullYear() - birth.getFullYear();
        let months = now.getMonth() - birth.getMonth();
        let days = now.getDate() - birth.getDate();
        if (days < 0) { months--; days += 30; }
        if (months < 0) { years--; months += 12; }
        await sock.sendMessage(from, {
            text: `┌── *ᴀɢᴇ*\n│ 🎂 *${years}* years\n│ 📅 *${months}* months\n│ 📆 *${days}* days\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
        }, { quoted: msg });
    }
};
