const BOOKS = [
  ['Shayad (شاید)', 'Pehla majmua, John Elia ki zindagi mein shaya hua'],
  ['Yaani (یعنی)', 'Wafat ke baad shaya hone wala majmua'],
  ['Gumaan (گمان)', 'Wafat ke baad shaya hone wala majmua'],
  ['Lekin (لیکن)', 'Wafat ke baad shaya hone wala majmua'],
  ['Goya (گویا)', 'Wafat ke baad shaya hone wala majmua']
];

module.exports = {
  name: 'johnelia',
  category: 'BOOKS',
  description: 'John Elia ki kitabein',
  async execute({ sock, msg, from, args }) {
    const n = parseInt(args?.[0]);
    const book = BOOKS[n - 1];
    const text = book
      ? [`Kitab: ${book[0]}`, `Ta'aruf: ${book[1]}`,
        `John Elia Rekhta par: https://www.rekhta.org/poets/jaun-eliya`,
        `Kitab khareedne ke liye: https://www.google.com/search?q=${encodeURIComponent(`Jaun Elia ${book[0].split(' ')[0]} book buy Pakistan`)}`].join('\n')
      : [...BOOKS.map((b, i) => `${i + 1}. ${b[0]}`), 'Likhein: .johnelia 1'].join('\n');
    await sock.sendMessage(from, { text }, { quoted: msg });
  }
};
