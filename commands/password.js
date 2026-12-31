module.exports = {
    name: 'password',
    aliases: ['pass', 'genpass'],
    category: 'TOOLS',
    description: 'Random password generate',
    async execute({ sock, msg, from, args }) {
        const len = Math.min(64, Math.max(6, parseInt(args[0], 10) || 12));
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
        let p = '';
        for (let i = 0; i < len; i++) p += chars[Math.floor(Math.random() * chars.length)];
        await sock.sendMessage(from, { text: `🔐 *Password (${len})*\n\`${p}\`` }, { quoted: msg });
    }
};
