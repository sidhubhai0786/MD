module.exports = {
    name: 'speed',
    aliases: ['latency'],
    category: 'PERSONAL',
    description: 'Bot speed test',
    async execute({ sock, msg, from }) {
        const start = Date.now();
        const sent = await sock.sendMessage(from, { text: 'Testing...' }, { quoted: msg });
        const ms = Date.now() - start;
        await sock.sendMessage(from, { text: `⚡ *Speed:* ${ms}ms`, edit: sent.key }).catch(() => {});
    }
};
