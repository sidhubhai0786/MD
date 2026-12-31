const BOOKS = [
  ['Sahih Bukhari', 'Imam Bukhari', 'Hadith'],
  ['Sahih Muslim', 'Imam Muslim', 'Hadith'],
  ['Riyad us Saliheen', 'Imam Nawawi', 'Hadith aur akhlaq'],
  ['Arbaeen Nawawi', 'Imam Nawawi', '40 ke qareeb bunyadi ahadith'],
  ['Tafseer Ibn Kathir', 'Ibn Kathir', 'Quran ki tafseer'],
  ['Al-Adab al-Mufrad', 'Imam Bukhari', 'Adab aur akhlaq'],
  ['Shamail Tirmidhi', 'Imam Tirmidhi', 'Nabi ﷺ ke akhlaq o aadaat'],
  ['Qasas al-Anbiya', 'Ibn Kathir', 'Anbiya ke waqiat'],
  ['Ihya Ulum al-Din', 'Imam Ghazali', 'Islah aur tazkiya'],
  ['Kimiya-e-Saadat', 'Imam Ghazali', 'Islah aur akhlaq']
];

module.exports = {
  name: 'kitab',
  category: 'ISLAMIC',
  description: 'Islami kitabein',
  async execute({ sock, msg, from, args }) {
    const n = parseInt(args?.[0]);
    const book = BOOKS[n - 1];
    const text = book
      ? [`Kitab: ${book[0]}`, `Musannif: ${book[1]}`, `Mauzu: ${book[2]}`,
        `Urdu nuskha dhoondein: https://www.google.com/search?q=${encodeURIComponent(`${book[0]} Urdu`)}`].join('\n')
      : [...BOOKS.map((b, i) => `${i + 1}. ${b[0]}`), 'Likhein: .kitab 1'].join('\n');
    await sock.sendMessage(from, { text }, { quoted: msg });
  }
};
