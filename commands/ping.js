module.exports = {
    name: 'ping',
    aliases: ['p', 'speed'],
    category: 'GENERAL',
    description: 'Check bot response speed',
    async execute({ sock, msg, from }) {
        const start = Date.now();
        const sent = await sock.sendMessage(from, { text: '⚡ *ᴘɪɴɢɪɴɢ...*' }, { quoted: msg });
        const latency = Date.now() - start;

        await sock.sendMessage(from, {
            text: `┌── *ᴘɪɴɢ*\n│ *ꜱᴘᴇᴇᴅ:* ${latency}ms\n└ *ꜱᴛᴀᴛᴜꜱ:* ᴏɴʟɪɴᴇ`,
            edit: sent.key
        }).catch(async () => {
            await sock.sendMessage(from, {
                text: `┌── *ᴘɪɴɢ*\n│ *ꜱᴘᴇᴇᴅ:* ${latency}ms\n└ *ꜱᴛᴀᴛᴜꜱ:* ᴏɴʟɪɴᴇ`
            }, { quoted: msg });
        });
    }
};
