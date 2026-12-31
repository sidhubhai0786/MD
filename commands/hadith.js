module.exports = {
    name: 'hadith',
    aliases: ['hadees'],
    category: 'ISLAMIC',
    description: 'Random short hadith',
    async execute({ sock, msg, from }) {
        const list = [
            'Actions are judged by intentions. (Bukhari)',
            'The best of you are those who learn the Quran and teach it. (Bukhari)',
            'A Muslim is the one from whose tongue and hands the Muslims are safe. (Bukhari)',
            'None of you truly believes until he loves for his brother what he loves for himself. (Bukhari)'
        ];
        await sock.sendMessage(from, { text: `📖 *ʜᴀᴅɪᴛʜ*\n\n${list[Math.floor(Math.random()*list.length)]}` }, { quoted: msg });
    }
};
