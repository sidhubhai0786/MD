module.exports = {
  name: 'discount',
  category: 'TOOLS',
  description: 'Discount ke baad qeemat',
  async execute({ sock, msg, from, args }) {
    const q = (args || []).join(' ').trim();
    const run = () => { const [p,d]=q.split(/\s+/).map(Number); if(!(p>0)||!(d>=0&&d<=100)) return 'Likhein: .discount 2000 25'; return 'Bachat: '+(p*d/100).toFixed(2)+'\nQeemat: '+(p*(1-d/100)).toFixed(2); };
    await sock.sendMessage(from, { text: run() }, { quoted: msg });
  }
};
