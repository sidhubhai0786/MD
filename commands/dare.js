module.exports = {
    name: 'dare',
    aliases: ['challenge'],
    category: 'FUN',
    description: 'Dare challenge',
    async execute({ sock, msg, from }) {
        const list = [
            'Group mein apni last photo bhejo (safe wali).',
            'Status pe "I love this group" likho 1 ghante ke liye.',
            'Kisi random member ko "I miss you" bhejo.',
            'Apni voice note mein ek joke sunaao.'
        ];
        await sock.sendMessage(from, { text: `🔴 *ᴅᴀʀᴇ*\n\n${list[Math.floor(Math.random()*list.length)]}` }, { quoted: msg });
    }
};
