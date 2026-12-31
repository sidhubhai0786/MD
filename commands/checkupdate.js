module.exports = {
    name: 'checkupdate',
    aliases: ['updatecheck', 'botupdate'],
    category: 'OWNER',
    description: 'Bot version / update info',
    async execute({ sock, msg, from, isOwner }) {
        if (!isOwner) return sock.sendMessage(from, { text: '❌ Owner only.' }, { quoted: msg });
        const { loadCommands } = require('../commandHandler');
        const cmds = loadCommands(true);
        await sock.sendMessage(from, {
            text: `🔄 *Bot Status*\n\nCommands loaded: *${cmds.size}*\nHot-reload: *ON*\nUptime: ${Math.floor(process.uptime())}s\n\n_GitHub pe file update → Railway auto restart + hot-reload commands folder watch karta hai._`
        }, { quoted: msg });
    }
};
