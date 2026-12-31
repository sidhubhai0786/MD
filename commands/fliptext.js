module.exports = {
    name: 'flip',
    aliases: ['fliptext', 'upside'],
    category: 'PERSONAL',
    description: 'Text ko upside down flip karein',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.flip your text`' }, { quoted: msg });
        const map = {a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z',' ':' '};
        const flipped = q.toLowerCase().split('').reverse().map(c => map[c] || c).join('');
        await sock.sendMessage(from, { text: flipped }, { quoted: msg });
    }
};
