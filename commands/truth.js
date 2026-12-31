module.exports = {
    name: 'truth',
    aliases: ['truthdare'],
    category: 'FUN',
    description: 'Truth question',
    async execute({ sock, msg, from }) {
        const list = [
            'Sabse badi jhoot kab boli?',
            'Kis se sabse zyada pyaar hai?',
            'Apni sabse embarrassing baat batao.',
            'Kabhi kisi ka secret leak kiya?',
            'Sabse weird dream kya tha?'
        ];
        await sock.sendMessage(from, { text: `🔵 *ᴛʀᴜᴛʜ*\n\n${list[Math.floor(Math.random()*list.length)]}` }, { quoted: msg });
    }
};
