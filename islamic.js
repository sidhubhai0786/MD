// Saari Islamic commands. Quran: alquran.cloud, auqaat: aladhan.com, hadith: fawazahmed0/hadith-api
async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const ED = 'editions/quran-uthmani,ur.jalandhry';

async function ayah(ref) {
  const [ar, ur] = (await get(`https://api.alquran.cloud/v1/ayah/${ref}/${ED}`)).data;
  return `${ar.text}\nTarjuma: ${ur.text}\nHawala: ${ar.surah.englishName} ${ar.surah.number}:${ar.numberInSurah}`;
}

// Lambi surah: 10 ayaat fi page
async function surah(number, page, cmd) {
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1 || n > 114) return 'Likhein: .surah 36 (1 se 114)';
  const [ar, ur] = (await get(`https://api.alquran.cloud/v1/surah/${n}/${ED}`)).data;
  const pages = Math.ceil(ar.ayahs.length / 10);
  const p = Math.min(Math.max(parseInt(page) || 1, 1), pages);
  const out = [`${ar.englishName} (page ${p}/${pages})`];
  for (let i = (p - 1) * 10; i < Math.min(p * 10, ar.ayahs.length); i++) {
    out.push(`${ar.ayahs[i].text} (${i + 1})`, ur.ayahs[i].text);
  }
  if (p < pages) out.push(`Agla: .${cmd} ${p + 1}`);
  return out.join('\n');
}

async function timings(city) {
  return (await get(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city || 'Lahore')}&country=Pakistan&method=1&school=1`)).data;
}

const commands = {
  ayatulkursi: ['Ayatul Kursi', () => ayah('2:255')],
  yaseen: ['Surah Yaseen', a => surah(36, a[0], 'yaseen')],
  rehman: ['Surah Rehman', a => surah(55, a[0], 'rehman')],
  mulk: ['Surah Mulk', a => surah(67, a[0], 'mulk')],
  ikhlas: ['Surah Ikhlas', () => surah(112, 1, 'ikhlas')],
  sehri: ['Sehri ka waqt', async a => `Sehri khatam (Fajr): ${(await timings(a.join(' '))).timings.Fajr}`],
  iftar: ['Iftar ka waqt', async a => `Iftar (Maghrib): ${(await timings(a.join(' '))).timings.Maghrib}`],
  qibla: ['Qibla ki simt', async a => {
    const { latitude, longitude } = (await timings(a.join(' '))).meta;
    const d = (await get(`https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`)).data;
    return `Qibla: shumal (North) se ${d.direction.toFixed(1)}° ghari ke rukh`;
  }],
  asma: ['Allah ke 99 naam', async a => {
    const n = Math.min(Math.max(parseInt(a[0]) || 1 + Math.floor(Math.random() * 99), 1), 99);
    const d = (await get(`https://api.aladhan.com/v1/asmaAlHusna/${n}`)).data[0];
    return `${n}. ${d.name}\n${d.transliteration}: ${d.en.meaning}`;
  }],
  rabbana: ['Dunya o akhirat ki dua', () => ayah('2:201')],
  duailm: ['Ilm ki dua', () => ayah('20:114')],
  duawalidain: ['Walidain ke liye dua', () => ayah('17:24')],
  duamushkil: ['Mushkil waqt ki dua', () => ayah('21:87')],
  duanamaz: ['Namaz ki pabandi ki dua', () => ayah('14:40')],
  waqiah: ['Surah Waqiah', a => surah(56, a[0], 'waqiah')],
  kahf: ['Surah Kahf', a => surah(18, a[0], 'kahf')],
  duaaulad: ['Ahl o aulad ki dua', () => ayah('25:74')],
  duamaghfirat: ['Maghfirat ki dua', () => ayah('7:23')],
  duasabr: ['Sabr ki dua', () => ayah('2:250')],
  zakat: ['Zakat ka hisaab', a => {
    const n = Number(String(a[0] || '').replace(/,/g, ''));
    return n > 0 ? `Zakat (2.5%): ${(n * 0.025).toFixed(2)}\nNisab ki shart ke liye aalim se poochein.` : 'Likhein: .zakat 500000';
  }]
};

module.exports = name => ({
  name,
  category: 'ISLAMIC',
  description: commands[name][0],
  async execute({ sock, msg, from, args }) {
    let text;
    try { text = await commands[name][1](args || []); }
    catch (err) {
      console.error(`[${name}]`, err.message);
      text = '❌ Abhi data nahi mil saka, dobara koshish karein.';
    }
    await sock.sendMessage(from, { text }, { quoted: msg });
  }
});
module.exports.names = Object.keys(commands);
