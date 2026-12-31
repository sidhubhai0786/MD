module.exports = {
    name: 'uptime',
    aliases: ['runtime2'],
    category: 'PERSONAL',
    description: 'Bot uptime',
    async execute({ sock, msg, from }) {
        const t = process.uptime();
        const h = Math.floor(t/3600), m = Math.floor((t%3600)/60), s = Math.floor(t%60);
        await sock.sendMessage(from, { text: `⏱ *Uptime:* ${h}h ${m}m ${s}s` }, { quoted: msg });
    }
};
