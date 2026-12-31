module.exports = {
    name: 'morse',
    aliases: ['tomorse'],
    category: 'PERSONAL',
    description: 'Text ko Morse code mein',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.morse hello`' }, { quoted: msg });
        const map = {A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',' ':'/'};
        const out = q.toUpperCase().split('').map(c => map[c] || c).join(' ');
        await sock.sendMessage(from, { text: `📡 *Morse*\n\n${out}` }, { quoted: msg });
    }
};
