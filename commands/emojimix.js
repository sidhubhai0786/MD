module.exports = {
    name: 'emix',
    aliases: ['emojimix', 'mixemoji'],
    category: 'PERSONAL',
    description: 'Do emojis mix karke sticker jaisa (text)',
    async execute({ sock, msg, from, args }) {
        if (args.length < 2) return sock.sendMessage(from, { text: '❌ `.emix 😀 😎`' }, { quoted: msg });
        await sock.sendMessage(from, { text: `${args[0]} + ${args[1]} = ✨ (mix idea)` }, { quoted: msg });
    }
};
