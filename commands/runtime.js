module.exports = {
    name: 'runtime',
    aliases: ['uptime', 'botinfo'],
    category: 'GENERAL',
    description: 'Bot uptime / info',
    async execute({ sock, msg, from }) {
        const u = Math.floor(process.uptime());
        const h = Math.floor(u / 3600), m = Math.floor((u % 3600) / 60), s = u % 60;
        const mem = (process.memoryUsage().rss / 1024 / 1024).toFixed(1);
        const text =
            `┌── *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*\n` +
            `│ *Uptime:* ${h}h ${m}m ${s}s\n` +
            `│ *RAM:* ${mem} MB\n` +
            `│ *Node:* ${process.version}\n` +
            `│ *Prefix:* .\n` +
            `└──────────────`;
        await sock.sendMessage(from, { text }, { quoted: msg });
    }
};
