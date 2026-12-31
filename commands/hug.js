module.exports = {
    name: 'hug',
    aliases: ['hugs'],
    category: 'FUN',
    description: 'Send a virtual hug',
    async execute({ sock, msg, from, q }) {
        const target = q || 'everyone';
        await sock.sendMessage(from, {
            text: `🤗 *${msg.pushName || 'Someone'}* ne *${target}* ko tight hug diya!\n\n> Spread love ❤️`
        }, { quoted: msg });
    }
};
