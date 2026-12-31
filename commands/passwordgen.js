module.exports = {
    name: 'passgen',
    aliases: ['genpass', 'passwordgen', 'randompass'],
    category: 'PERSONAL',
    description: 'Strong random password generate karein',
    async execute({ sock, msg, from, args }) {
        const len = Math.min(Math.max(parseInt(args[0]) || 12, 6), 32);
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let pass = '';
        for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random() * chars.length)];
        await sock.sendMessage(from, { text: `🔐 *Password Generator*\n\nLength: ${len}\n\n\`${pass}\`\n\n_Copy & use safely._` }, { quoted: msg });
    }
};
