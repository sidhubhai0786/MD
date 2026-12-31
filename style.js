// Har command reply ka aik hi style
const FOOTER = '> 𝐏𝐨𝐰𝐞𝐫𝐝 𝐁𝐲 𝗔𝗠𝗔𝗡-𝐓𝐄𝐂𝐇';
const FOOTER_TEXT = FOOTER.slice(2); // buttons ke liye
const LINE = '╰┉┉┉┉┉┉┉┉┉┉┉┉┉┉┉┉❥';
const SMALL = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';
const plain = s => Array.from(s).map(c => { const i = Array.from(SMALL).indexOf(c); return i < 0 ? c : String.fromCharCode(97 + i); }).join('');
const bold = c => /[A-Z]/.test(c) ? String.fromCodePoint(0x1D400 + c.charCodeAt(0) - 65)
  : /[a-z]/.test(c) ? String.fromCodePoint(0x1D41A + c.charCodeAt(0) - 97) : c;
const title = s => plain(s).replace(/\*/g, '').trim().toLowerCase()
  .replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase())
  .replace(/[A-Za-z]/g, bold);
// "*ꜱᴘᴇᴇᴅ:*" -> "𝐒ᴘᴇᴇᴅ:"
const label = l => l.replace(/^\*([^*\n]+:)\*/, (m, t) => {
  const a = Array.from(t), first = plain(a[0]);
  if (/^[a-z]$/i.test(first)) a[0] = bold(first.toUpperCase());
  return a.join('');
});

function format(text, name) {
  if (typeof text !== 'string' || !text.trim() || text.startsWith('╭━═❲')) return text;
  let lines = text.split('\n');
  let head = name;
  const box = lines[0].match(/^┌──\s*(.+)$/);
  const emo = lines[0].match(/^[^\w*`]*\*([^*]{1,30})\*$/);
  if (box) { head = box[1]; lines.shift(); }
  else if (emo && lines.length > 1) { head = emo[1]; lines.shift(); }

  let code = false;
  const body = [];
  for (let l of lines) {
    if (l.trim().startsWith('```')) { body.push({ l, raw: true }); code = !code; continue; }
    if (code) { body.push({ l, raw: true }); continue; }
    l = l.replace(/^[│└]\s?/, '').trim();
    if (!l || /^(> .*)?\*?𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓\*?( •.*)?$/.test(l)) continue;
    body.push({ l: label(l), raw: false });
  }
  const styled = body.filter(b => !b.raw);
  styled.forEach((b, i) => {
    const mark = i === 0 ? '┣┬⟡ ' : i === styled.length - 1 ? '┋╰⟡ ' : '┋├⟡ ';
    b.l = (styled.length === 1 ? '┣⟡ ' : mark) + b.l;
  });
  return [`╭━═❲ ${title(head)}`, ...body.map(b => b.l), LINE, FOOTER].join('\n');
}

// Jin messages ka design alag hai (menu waghera) un par sirf footer
function withFooter(content) {
  if (!content || typeof content !== 'object') return content;
  const out = { ...content };
  for (const key of ['text', 'caption']) {
    if (typeof out[key] === 'string' && !out[key].includes(FOOTER_TEXT)) out[key] += '\n' + FOOTER;
  }
  return out;
}

const LINKS = {
  developer: 'https://amanullah-dev.vercel.app',
  channel: 'https://whatsapp.com/channel/0029Vb8Hsxs72WU1Dx57eu1q'
};
const VERSION = '𝟐.𝟗.𝟎';

const connectText = () => [
  '╭━═❲ 𓆩♡𝗔𝗠𝗔𝗡 𝗠𝗗',
  '┃✾╭──────────────╮',
  '┃✾┋ 𝗦𝘁𝗮𝘁𝘂𝘀: 𝗖𝗼𝗻𝗻𝗲𝗰𝘁𝗲𝗱',
  '┃✾┋ 𝗦𝘆𝘀𝘁𝗲𝗺: 𝗔𝗰𝘁𝗶𝘃𝗲',
  '┃✾┋ 𝗦𝗲𝗿𝘃𝗲𝗿: 𝗥𝘂𝗻𝗻𝗶𝗻𝗴',
  '┃✾┋ 𝗠𝗼𝗱𝘂𝗹𝗲𝘀: 𝗔𝗰𝘁𝗶𝘃𝗲',
  '┃✾╰──────────────╯',
  '╰━━━━━━━━━━━━━━━━┈⊷'
].join('\n');

const menuBox = ({ owner, commands, mode, prefix, uptime }) => [
  '╭╍╍═❲ 𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓',
  `┣❥ 𝐎ᴡɴᴇʀ : ${owner}`,
  `┣❥ 𝐂ᴍᴅꜱ : ${commands}`,
  `┣❥ 𝐌ᴏᴅᴇ : ${mode}`,
  `┣❥ 𝐏ʀᴇꜰɪx : 『 ${prefix} 』`,
  `┣❥ 𝐓ɪᴍᴇ : ${new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Karachi' })}`,
  `┣❥ 𝐔ᴘᴛɪᴍᴇ : ${Math.floor(uptime / 3600)}h ${Math.floor(uptime / 60) % 60}m ${Math.floor(uptime % 60)}s`,
  '┣❥ 𝐁ᴀɪʟᴇʏs : 𝗠𝘂𝗹𝘁𝗶 𝗗𝗲𝘃𝗶𝗰𝗲',
  '┣❥ 𝐒ᴇʀᴠᴇʀ : 𝗥𝘂𝗻𝗻𝗶𝗻𝗴',
  `┣❥ 𝐕ᴇʀsɪᴏɴ : ${VERSION}`,
  '╰━━━━━━━━━━━━━━━━━┈⊷'
].join('\n');

const urlButton = (display_text, url) => ({
  name: 'cta_url',
  buttonParamsJson: JSON.stringify({ display_text, url, merchant_url: url })
});

// Categories list (buttons ke andar)
const categorySections = categories => [{
  title: '🎀 CATEGORIES 🎀',
  rows: categories.filter(c => c !== 'CORE').map(c => ({
    id: `cat_select_${encodeURIComponent(c)}`,
    title: c.slice(0, 24),
    description: `Tap to view ${c.toLowerCase()} commands ✌️ツ`
  }))
}];

function styleSock(sock, name) {
  const wrapped = Object.create(sock);
  wrapped.sendMessage = (jid, content, options) => {
    if (content && !content.interactiveMessage && !content.buttons) {
      content = { ...content };
      for (const key of ['text', 'caption']) if (content[key]) content[key] = format(content[key], name);
    }
    return sock.sendMessage(jid, content, options);
  };
  return wrapped;
}

module.exports = { format, styleSock, withFooter, FOOTER, FOOTER_TEXT, LINKS, connectText, menuBox, urlButton, categorySections };
