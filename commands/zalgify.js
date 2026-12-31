module.exports = {
    name: 'zalgo',
    aliases: ['glitch', 'zalgify'],
    category: 'PERSONAL',
    description: 'Text ko zalgo/glitch style mein',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.zalgo hello`' }, { quoted: msg });
        const zalgo = (text) => {
            const marks = ['̍','̎','̄','̅','̿','̑','̆','̐','͒','͗','͑','̇','̈','̊','͂','̓','̈́','͊','͋','͌','̃','̂','̌','͐','̀','́','̋','̏','̒','̓','̔','̽','̉','ͣ','ͤ','ͥ','ͦ','ͧ','ͨ','ͩ','ͪ','ͫ','ͬ','ͭ','ͮ','ͯ','̾','͛','͆','̚'];
            return text.split('').map(c => c + marks[Math.floor(Math.random()*marks.length)] + marks[Math.floor(Math.random()*marks.length)]).join('');
        };
        await sock.sendMessage(from, { text: zalgo(q.slice(0, 50)) }, { quoted: msg });
    }
};
