module.exports = {
    name: 'simdb',
    aliases: ['siminfo'],
    category: 'TOOLS',
    description: 'Placeholder SIM database command',
    async execute({ sock, msg, from }) {
        await sock.sendMessage(from, {
            text: '┌── *ꜱɪᴍ ᴅʙ*\n│ Feature reserved.\n│ Owner se contact karein.\n└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*'
        }, { quoted: msg });
    }
};
