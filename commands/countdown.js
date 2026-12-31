module.exports = {
  name: 'countdown',
  category: 'TOOLS',
  description: 'Kitne din baqi hain',
  async execute({ sock, msg, from, args }) {
    const q = (args || []).join(' ').trim();
    const run = () => { const d=new Date(q+'T00:00:00+05:00'); const days=Math.ceil((d-Date.now())/864e5); if(!/^\d{4}-\d{2}-\d{2}$/.test(q)||!(days>=0)) return 'Likhein: .countdown 2027-08-14'; return 'Baqi din: '+days; };
    await sock.sendMessage(from, { text: run() }, { quoted: msg });
  }
};
