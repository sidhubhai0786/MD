// Movie aur drama ki maloomat (Wikipedia) + dekhne ke official raaste
async function find(query, kind) {
  const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=1' +
    '&prop=extracts|pageimages&exintro=1&explaintext=1&exsentences=3&piprop=thumbnail&pithumbsize=600' +
    `&gsrsearch=${encodeURIComponent(`${query} ${kind}`)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'AmanMiniBot/1.0' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Object.values((await res.json()).query?.pages || {})[0];
}

module.exports = (name, kind) => ({
  name,
  category: 'MOVIES',
  description: `${name} ki maloomat aur trailer`,
  async execute({ sock, msg, from, args }) {
    const query = (args || []).join(' ').trim();
    const reply = content => sock.sendMessage(from, content, { quoted: msg });
    if (!query) return reply({ text: `Naam likhein: .${name} <naam>` });
    try {
      const page = await find(query, kind);
      if (!page) return reply({ text: '❌ Kuch nahi mila.' });
      const q = encodeURIComponent(page.title);
      const lines = [
        `Name: ${page.title}`,
        `About: ${(page.extract || 'N/A').replace(/\s+/g, ' ')}`,
        name === 'drama'
          ? `Episodes: https://www.youtube.com/results?search_query=${q}+official+episodes`
          : `Trailer: https://www.youtube.com/results?search_query=${q}+official+trailer`,
        `Kahan dekhein: https://www.justwatch.com/pk/search?q=${q}`
      ];
      const text = lines.join('\n');
      return reply(page.thumbnail ? { image: { url: page.thumbnail.source }, caption: text } : { text });
    } catch (err) {
      console.error(`[${name}]`, err.message);
      return reply({ text: '❌ Search abhi nahi ho saki, thori dair baad koshish karein.' });
    }
  }
});
