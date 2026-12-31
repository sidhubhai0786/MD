const { styleSock, withFooter, FOOTER, FOOTER_TEXT, LINKS, connectText, menuBox, urlButton, categorySections } = require('./style');
const fs = require('fs');
const path = require('path');
const config = require('./config');

// Gifted Buttons — real interactive buttons + lists for Baileys
let sendButtons = null;
let sendList = null;
let sendInteractiveMessage = null;
try {
  const gifted = require('gifted-btns');
  sendButtons = gifted.sendButtons || gifted.default?.sendButtons;
  sendList = gifted.sendList || gifted.default?.sendList;
  sendInteractiveMessage = gifted.sendInteractiveMessage || gifted.default?.sendInteractiveMessage;
} catch (err) {
  console.warn('[gifted-btns] not installed or failed to load:', err.message);
}

const PREFIX = '.';
const COMMANDS_DIR = path.join(__dirname, 'commands');
const SESSIONS_DIR = path.join(__dirname, 'sessions');
const ASSETS_DIR = path.join(__dirname, 'assets');

// Menu extra buttons (fallback; prefer per-phone settings)
const FALLBACK_OWNER_NUMBER = String(config.OWNER_NUMBER || '923177854793').replace(/[^0-9]/g, '');
const CHANNEL_URL = LINKS.channel;

// ── NEWSLETTER CHANNEL (news alert) — auto native button ────────────
const NEWS_CHANNEL_ID = '120363407510749622@newsletter';
const NEWS_CHANNEL_NAME = '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓 ᴜᴘᴅᴀᴛᴇꜱ';
const NEWS_CHANNEL_URL = LINKS.channel;

const sentBotIds = new Set();
const pendingCategoryPickPrompts = new Map();

let cachedCommands = null;
let cachedCommandsAt = 0;
const COMMAND_CACHE_MS = Math.max(200, Number(process.env.COMMAND_CACHE_MS || 800));

fs.mkdirSync(COMMANDS_DIR, { recursive: true });
fs.mkdirSync(SESSIONS_DIR, { recursive: true });
fs.mkdirSync(ASSETS_DIR, { recursive: true });

// ── AUTO HOT-RELOAD ─────────────────────────────────────────────────
let watchTimer = null;
let watcherStarted = false;

function invalidateCommandCache() {
  cachedCommands = null;
  cachedCommandsAt = 0;
}

function startCommandsWatcher() {
  if (watcherStarted) return;
  watcherStarted = true;
  try {
    fs.watch(COMMANDS_DIR, { persistent: false }, (eventType, filename) => {
      if (!filename || !filename.endsWith('.js')) return;
      if (watchTimer) clearTimeout(watchTimer);
      watchTimer = setTimeout(() => {
        invalidateCommandCache();
        try {
          const count = loadCommands(true).size;
          console.log(`[HOT-RELOAD] Commands auto-reloaded (${eventType}: ${filename}) → ${count} commands`);
        } catch (e) {
          console.error('[HOT-RELOAD ERROR]', e.message);
        }
      }, 400);
    });
    console.log('[HOT-RELOAD] Watching commands/ folder for changes (auto reload enabled)');
  } catch (e) {
    console.warn('[HOT-RELOAD] fs.watch not available:', e.message);
  }
}

startCommandsWatcher();

const SMALL_CAPS_MAP = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ',
  h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ',
  o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ',
  v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
};

function toSmallCaps(str) {
  return String(str || '').toLowerCase()
    .split('')
    .map(ch => SMALL_CAPS_MAP[ch] || ch)
    .join('');
}

function formatUptime() {
  const total = Math.floor(process.uptime());
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}h ${m}m ${s}s`;
}

function trackSentMessage(sentMsg) {
  const id = sentMsg?.key?.id;
  if (!id) return;
  sentBotIds.add(id);
  setTimeout(() => sentBotIds.delete(id), 30000);
}

function getSessionPhone(sock) {
  const rawId = sock?.user?.id || sock?.authState?.creds?.me?.id || '';
  return rawId.split(':')[0].split('@')[0].replace(/[^0-9]/g, '') || 'default';
}

function safeRequireCommand(fileName) {
  const fullPath = path.join(COMMANDS_DIR, fileName);
  if (!fs.existsSync(fullPath)) return null;
  try {
    return require(fullPath);
  } catch (err) {
    console.error(`[COMMAND LOAD] ${fileName}:`, err.message);
    return null;
  }
}

async function getBotSettings(phone) {
  const { getSetting } = require('./mongoStore');
  const botName = await getSetting(phone, 'bot_name', config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓');
  const ownerName = await getSetting(phone, 'owner_name', config.DEV_NAME || '𝐀𝐌𝐀𝐍 𝐃𝐄𝐕');
  const ownerNumber = String(
    await getSetting(phone, 'owner_number', config.OWNER_NUMBER || FALLBACK_OWNER_NUMBER) || FALLBACK_OWNER_NUMBER
  ).replace(/[^0-9]/g, '');
  const menuImage = await getSetting(phone, 'menu_image', config.MENU_IMAGE || '');
  const connectImage = await getSetting(phone, 'connect_image', config.MENU_IMAGE || '');
  const buttonMenu = await getSetting(phone, 'button_menu', 'on');
  const footer = await getSetting(phone, 'menu_footer', '');
  return {
    botName,
    ownerName,
    ownerNumber: ownerNumber || FALLBACK_OWNER_NUMBER,
    menuImage,
    connectImage,
    buttonMenu: String(buttonMenu).toLowerCase() !== 'off',
    footer
  };
}

// ── PRETTY LONG LIST — exact box style + native newsletter context ─
function buildPrettyLongList({ menuText, catMap, botName }) {
  let out = menuText + '\n\n';
  // "ALL COMMANDS" text removed

  for (const [cat, list] of catMap.entries()) {
    out += `\n┌ *${toSmallCaps(cat)}*\n`;
    for (const cmdName of list) {
      out += `│ ${PREFIX}${toSmallCaps(cmdName)}\n`;
    }
    out += `└────\n`;
  }

  out += `\n${FOOTER}`;

  return { text: out.trim() };
}

// Built-in menu
async function executeMenu({ sock, msg, from, commands }) {
  const phone = getSessionPhone(sock);
  const settings = await getBotSettings(phone);
  const catMap = collectCategoriesMap(commands);
  const categories = Array.from(catMap.keys());

  const mode = await safeRequireCommand('mode.js')?.getBotMode?.(phone) || 'public';
  const menuText = menuBox({
    owner: settings.ownerName,
    commands: commands.size,
    mode: mode === 'private' ? 'Private' : 'Public',
    prefix: PREFIX,
    uptime: process.uptime()
  });
  const imageUrl = settings.menuImage || config.MENU_IMAGE || '';
  const imageOpt = imageUrl ? { url: imageUrl } : undefined;
  const footerText = settings.footer || FOOTER_TEXT;
  const ownerWa = settings.ownerNumber || FALLBACK_OWNER_NUMBER;

  // ── BUTTON MENU OFF → Long list + Native "View channel" Button ─────
  if (!settings.buttonMenu) {
    const longListData = buildPrettyLongList({
      menuText,
      catMap,
      botName: settings.botName
    });

    const messagePayload = {
      text: longListData.text
    };

    if (imageOpt) {
      messagePayload.image = imageOpt;
      messagePayload.caption = longListData.text;
      delete messagePayload.text;
    }

    try {
      await sock.sendMessage(from, messagePayload, { quoted: msg });
      return;
    } catch (err) {
      console.warn('[long-list native newsletter error]', err.message);
    }

    // Fallback if contextInfo fails
    if (imageOpt) {
      await sock.sendMessage(from, { image: imageOpt, caption: longListData.text }, { quoted: msg });
    } else {
      await sock.sendMessage(from, { text: longListData.text }, { quoted: msg });
    }
    return;
  }

  // ── BUTTON MENU ON → Interactive buttons / list ────────────────────
  const rows = categorySections(categories)[0].rows;

  const pending = { categories, expiresAt: Date.now() + 180000 };
  pendingCategoryPickPrompts.set(from, pending);
  const expiryTimer = setTimeout(() => {
    if (pendingCategoryPickPrompts.get(from) === pending) {
      pendingCategoryPickPrompts.delete(from);
    }
  }, 180000);
  expiryTimer.unref?.();

  const interactiveButtons = [{
    name: 'single_select',
    buttonParamsJson: JSON.stringify({
      title: '✨ 𝐓𝐚𝐩 𝐅𝐨𝐫 𝐂𝐚𝐭𝐞𝐠𝐨𝐫𝐢𝐞𝐬',
      sections: categorySections(categories)
    })
  }];

  const quickButtons = [
    urlButton('👑 𝐀𝐦𝐚𝐧 𝐃𝐞𝐯𝐞𝐥𝐨𝐩𝐞𝐫', LINKS.developer),
    urlButton('🪀 𝐕𝐢𝐞𝐰 𝐂𝐡𝐚𝐧𝐧𝐞𝐥', LINKS.channel)
  ];

  const allButtons = [...interactiveButtons, ...quickButtons];

  if (typeof sendInteractiveMessage === 'function') {
    try {
      await sendInteractiveMessage(sock, from, {
        text: menuText,
        footer: footerText,
        interactiveButtons: allButtons,
        image: imageOpt
      }, { quoted: msg });
      return;
    } catch (err) {
      console.warn('[menu native-flow]', err.message);
    }
  }

  if (typeof sendButtons === 'function') {
    try {
      await sendButtons(sock, from, {
        text: menuText,
        footer: FOOTER_TEXT,
        buttons: [
          { buttonId: 'menu_all_menu', buttonText: { displayText: '💖 All Commands' }, type: 1 },
          { buttonId: 'menu_view_category', buttonText: { displayText: '📂 Categories' }, type: 1 },
          { buttonId: 'owner_btn', buttonText: { displayText: '👑 Owner' }, type: 1 }
        ],
        image: imageOpt
      }, { quoted: msg });
      return;
    } catch (err) {
      console.warn('[menu buttons fallback]', err.message);
    }
  }

  if (typeof sendList === 'function') {
    try {
      await sendList(sock, from, {
        title: settings.botName,
        text: menuText,
        footer: FOOTER_TEXT,
        buttonText: '🌸 Open Menu',
        sections: categorySections(categories),
        image: imageOpt
      }, { quoted: msg });
      return;
    } catch (err) {
      console.warn('[menu list fallback]', err.message);
    }
  }

  // Final text fallback
  let fallback = menuText + '\n\n*Reply with a number or category name:*\n';
  categories.forEach((cat, i) => {
    fallback += `${i + 1}. ${cat} (${catMap.get(cat).length})\n`;
  });
  fallback += '0. All Commands';

  if (imageOpt) {
    try {
      await sock.sendMessage(from, { image: imageOpt, caption: fallback }, { quoted: msg });
      return;
    } catch (_) {}
  }
  await sock.sendMessage(from, { text: fallback }, { quoted: msg });
}

async function sendConnectMessage(sock, phone, fallbackImageUrl) {
  const targetJid = `${phone}@s.whatsapp.net`;
  const settings = await getBotSettings(phone);
  const imageUrl = settings.connectImage || settings.menuImage || fallbackImageUrl || config.MENU_IMAGE || '';

  const body = connectText();

  if (typeof sendInteractiveMessage === 'function') {
    try {
      const sent = await sendInteractiveMessage(sock, targetJid, {
        text: body,
        footer: FOOTER_TEXT,
        image: imageUrl ? { url: imageUrl } : undefined,
        interactiveButtons: [
          { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '𝐓𝐚𝐩 𝐅𝐨𝐫 𝐌𝐞𝐧𝐮', id: `${PREFIX}menu` }) },
          urlButton('𝐕𝐢𝐞𝐰 𝐂𝐡𝐚𝐧𝐧𝐞𝐥', LINKS.channel)
        ]
      });
      trackSentMessage(sent);
      return;
    } catch (err) {
      console.warn('[connect buttons]', err.message);
    }
  }

  // Buttons na chalein to saada message
  const caption = `${body}\n𝐓𝐚𝐩 𝐅𝐨𝐫 𝐌𝐞𝐧𝐮 : ${PREFIX}menu\n𝐕𝐢𝐞𝐰 𝐂𝐡𝐚𝐧𝐧𝐞𝐥 : ${LINKS.channel}`;

  if (imageUrl) {
    try {
      const sent = await sock.sendMessage(targetJid, withFooter({ image: { url: imageUrl }, caption }));
      trackSentMessage(sent);
      return;
    } catch (_) {}
  }

  try {
    const sent = await sock.sendMessage(targetJid, withFooter({ text: caption }));
    trackSentMessage(sent);
  } catch (err) {
    console.error('[CONNECT MSG ERR]', err.message);
  }
}

function loadCommands(force = false) {
  if (!force && cachedCommands && Date.now() - cachedCommandsAt < COMMAND_CACHE_MS) {
    return cachedCommands;
  }

  const commands = new Map();

  commands.set('menu', {
    name: 'menu',
    aliases: ['help', 'list', 'allmenu', 'aman'],
    category: 'CORE',
    execute: executeMenu
  });

  const files = fs.readdirSync(COMMANDS_DIR)
    .filter(file => file.endsWith('.js') && file.toLowerCase() !== 'menu.js' && !file.startsWith('_'));

  for (const file of files) {
    const fullPath = path.join(COMMANDS_DIR, file);
    try {
      delete require.cache[require.resolve(fullPath)];
      const cmd = require(fullPath);
      if (!cmd || !cmd.name || typeof cmd.execute !== 'function') continue;

      const cleanName = String(cmd.name).replace(/^\.+/, '').trim().toLowerCase();
      commands.set(cleanName, {
        name: cleanName,
        aliases: Array.isArray(cmd.aliases)
          ? cmd.aliases.map(a => String(a).toLowerCase())
          : [],
        category: String(cmd.category || 'GENERAL').toUpperCase(),
        execute: cmd.execute
      });
    } catch (err) {
      console.error(`[COMMAND LOAD] ${file}:`, err.message);
    }
  }

  cachedCommands = commands;
  cachedCommandsAt = Date.now();
  return commands;
}

function collectCategoriesMap(commands) {
  const map = new Map();
  map.set('CORE', ['menu']);

  for (const cmd of commands.values()) {
    if (cmd.name === 'menu') continue;
    const cat = String(cmd.category || 'GENERAL').toUpperCase().trim() || 'GENERAL';
    if (!map.has(cat)) map.set(cat, []);
    if (!map.get(cat).includes(cmd.name)) map.get(cat).push(cmd.name);
  }

  for (const [, list] of map.entries()) {
    list.sort((a, b) => a.localeCompare(b));
  }

  const ordered = new Map();
  if (map.has('CORE')) ordered.set('CORE', map.get('CORE'));

  const rest = Array.from(map.keys())
    .filter(k => k !== 'CORE')
    .sort((a, b) => a.localeCompare(b));

  for (const k of rest) ordered.set(k, map.get(k));
  return ordered;
}

async function sendSelectCategoryButtons(sock, msg, commands) {
  const from = msg.key.remoteJid;
  const catMap = collectCategoriesMap(commands);
  const categories = Array.from(catMap.keys());

  const pending = { categories, expiresAt: Date.now() + 180000 };
  pendingCategoryPickPrompts.set(from, pending);
  const expiryTimer = setTimeout(() => {
    if (pendingCategoryPickPrompts.get(from) === pending) {
      pendingCategoryPickPrompts.delete(from);
    }
  }, 180000);
  expiryTimer.unref?.();

  if (typeof sendList === 'function') {
    try {
      await sendList(sock, from, {
        title: 'Command Categories',
        text: 'Select a category to view its commands.',
        footer: FOOTER_TEXT,
        buttonText: 'Select Category',
        sections: categorySections(categories)
      }, { quoted: msg });
      return;
    } catch (err) {
      console.warn('[gifted-btns category list]', err.message);
    }
  }

  let text = '┌── *ᴄᴀᴛᴇɢᴏʀɪᴇꜱ*\n';
  categories.forEach((cat, idx) => {
    text += `│ ${idx + 1}. *${toSmallCaps(cat)}* (${catMap.get(cat).length})\n`;
  });
  text += '│ 0. *All Commands*\n';
  text += '└ *ʀᴇᴘʟʏ ɴᴜᴍʙᴇʀ ᴏʀ ɴᴀᴍᴇ*';

  await sock.sendMessage(from, { text }, { quoted: msg });
}

function buildSingleCategoryCommandsText(catUpper, cmdList) {
  let text = `┌ *${toSmallCaps(catUpper)}*\n`;
  for (const cmdName of cmdList) {
    text += `│ ${PREFIX}${toSmallCaps(cmdName)}\n`;
  }
  text += `└────\n└ *ᴛᴏᴛᴀʟ:* ${cmdList.length}`;
  return text.trim();
}

function buildAllCommandsText(commands, catMap) {
  let text =
    `┌── *${config.BOT_NAME || '𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓'}*\n` +
    `│ *ᴜᴘᴛɪᴍᴇ:* ${formatUptime()}\n` +
    `└ *ᴄᴍᴅꜱ:* ${commands.size}\n\n`;

  // "ALL COMMANDS" text removed here too

  for (const [cat, list] of catMap.entries()) {
    text += `\n┌ *${toSmallCaps(cat)}*\n`;
    for (const cmdName of list) {
      text += `│ ${PREFIX}${toSmallCaps(cmdName)}\n`;
    }
    text += `└────\n`;
  }

  return text.trim();
}

function unwrapMessage(msg) {
  let inner = msg?.message || null;
  for (let i = 0; inner && i < 6; i++) {
    const next =
      inner.ephemeralMessage?.message ||
      inner.viewOnceMessage?.message ||
      inner.viewOnceMessageV2?.message ||
      inner.viewOnceMessageV2Extension?.message ||
      inner.documentWithCaptionMessage?.message;
    if (!next) break;
    inner = next;
  }
  return inner;
}

function extractMessageText(msg) {
  const inner = unwrapMessage(msg);
  if (!inner) return '';

  const firstString = (...values) =>
    values.find(v => typeof v === 'string' && v.trim());

  const legacy = firstString(
    inner.buttonsResponseMessage?.selectedButtonId,
    inner.listResponseMessage?.singleSelectReply?.selectedRowId,
    inner.templateButtonReplyMessage?.selectedId
  );
  if (legacy) return legacy.trim();

  const native = inner.interactiveResponseMessage?.nativeFlowResponseMessage;
  if (native?.paramsJson) {
    try {
      const data = typeof native.paramsJson === 'string'
        ? JSON.parse(native.paramsJson)
        : native.paramsJson;

      const selected = firstString(
        data?.id,
        data?.selectedId,
        data?.selected_id,
        data?.row_id,
        data?.button_id,
        data?.selectedRowId,
        data?.params?.id,
        data?.params?.selectedId,
        data?.params?.selectedRowId
      );
      if (selected) return selected.trim();
    } catch (_) {}
  }

  const interactiveText = firstString(
    inner.interactiveResponseMessage?.body?.text,
    inner.interactiveResponseMessage?.body?.contentText,
    inner.interactiveResponseMessage?.nativeFlowResponseMessage?.name
  );

  return String(firstString(
    inner.conversation,
    inner.extendedTextMessage?.text,
    inner.imageMessage?.caption,
    inner.videoMessage?.caption,
    inner.documentMessage?.caption,
    interactiveText
  ) || '').trim();
}

function wrapSafeSock(sock) {
  return new Proxy(sock, {
    get(obj, prop) {
      if (prop === 'sendMessage') {
        return async (...args) => {
          const res = await obj.sendMessage(args[0], withFooter(args[1]), ...args.slice(2));
          trackSentMessage(res);
          return res;
        };
      }
      return typeof obj[prop] === 'function' ? obj[prop].bind(obj) : obj[prop];
    }
  });
}

async function handleIncomingMessages(sock, { messages, type }) {
  if (type !== 'notify' && type !== 'append') return;

  const modeModule = safeRequireCommand('mode.js');
  const botNumber = getSessionPhone(sock);
  const sessionSettings = await getBotSettings(botNumber);
  const ownerNumber = String(sessionSettings.ownerNumber || config.OWNER_NUMBER || botNumber).replace(/[^0-9]/g, '');

  let commands = null;
  const getCommands = () => {
    if (!commands) commands = loadCommands();
    return commands;
  };

  for (const msg of messages) {
    if (!msg || !msg.message) continue;
    if (msg.key?.remoteJid === 'status@broadcast') continue;
    if (msg.key?.id && sentBotIds.has(msg.key.id)) continue;

    const senderJid = msg.key.participant || msg.key.remoteJid;
    const senderNumber = senderJid
      ? senderJid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '')
      : '';
    // Owner = bot itself, session phone, custom owner_number, or global owner
    const isOwner = Boolean(msg.key.fromMe)
      || senderNumber === botNumber
      || (ownerNumber && senderNumber === ownerNumber);

    const body = extractMessageText(msg).trim();
    const lowerBody = body.toLowerCase();
    const safeSock = wrapSafeSock(sock);
    const from = msg.key.remoteJid;

    if (
      lowerBody === 'menu_all_menu' ||
      lowerBody === 'all menu' ||
      lowerBody === 'all commands' ||
      lowerBody === 'menu_all' ||
      lowerBody === 'all_commands'
    ) {
      const cmds = getCommands();
      const catMap = collectCategoriesMap(cmds);
      await safeSock.sendMessage(from, { text: buildAllCommandsText(cmds, catMap) }, { quoted: msg });
      continue;
    }

    if (
      lowerBody === 'menu_view_category' ||
      lowerBody === 'view category' ||
      lowerBody === 'browse categories' ||
      lowerBody === 'menu_categories' ||
      lowerBody === 'view_categories'
    ) {
      await sendSelectCategoryButtons(safeSock, msg, getCommands());
      continue;
    }

    // Native newsletter button tap fallback
    if (
      lowerBody === 'news_open_channel' ||
      lowerBody === 'news_btn' ||
      lowerBody === 'newsletter'
    ) {
      await safeSock.sendMessage(from, {
        text:
          `📰 *${NEWS_CHANNEL_NAME}*\n\n` +
          `🔗 ${NEWS_CHANNEL_URL}\n\n` +
          `> ᴊᴏɪɴ ᴛᴏ ꜱᴛᴀʏ ᴜᴘᴅᴀᴛᴇᴅ!`
      }, { quoted: msg });
      continue;
    }

    if (lowerBody === 'owner_btn' || lowerBody === 'owner') {
      await safeSock.sendMessage(from, {
        text:
          `👑 *ᴏᴡɴᴇʀ ᴄᴏɴᴛᴀᴄᴛ*\n\n` +
          `👤 ${sessionSettings.ownerName || config.DEV_NAME}\n` +
          `📱 ɴᴜᴍʙᴇʀ: ${ownerNumber || FALLBACK_OWNER_NUMBER}`
      }, { quoted: msg });
      continue;
    }

    if (lowerBody === 'channel_btn' || lowerBody === 'channel') {
      await safeSock.sendMessage(from, {
        text:
          `📢 *ᴄʜᴀɴɴᴇʟ*\n\n` +
          `🔗 ${CHANNEL_URL}\n\n` +
          `> ᴊᴏɪɴ ᴛᴏ ꜱᴛᴀʏ ᴜᴘᴅᴀᴛᴇᴅ!`
      }, { quoted: msg });
      continue;
    }

    if (lowerBody.startsWith('cat_select_')) {
      const encodedCat = body.slice('cat_select_'.length);
      let catUpper;
      try {
        catUpper = decodeURIComponent(encodedCat).toUpperCase();
      } catch (_) {
        catUpper = encodedCat.toUpperCase();
      }

      const cmds = getCommands();
      const catMap = collectCategoriesMap(cmds);
      const cmdList = catMap.get(catUpper) || [];

      await safeSock.sendMessage(from, {
        text: cmdList.length
          ? buildSingleCategoryCommandsText(catUpper, cmdList)
          : `┌ *${toSmallCaps(catUpper)}*\n└ No commands are currently registered in this category.`
      }, { quoted: msg });
      continue;
    }

    const catPromptEntry = pendingCategoryPickPrompts.get(from);
    if (catPromptEntry && catPromptEntry.expiresAt <= Date.now()) {
      pendingCategoryPickPrompts.delete(from);
    }

    if (
      catPromptEntry &&
      catPromptEntry.expiresAt > Date.now() &&
      Array.isArray(catPromptEntry.categories) &&
      !body.startsWith(PREFIX)
    ) {
      const cats = catPromptEntry.categories;
      const numChoice = parseInt(lowerBody, 10);

      if (numChoice === 0 || lowerBody === 'all' || lowerBody === 'all commands' || lowerBody === 'menu_all_menu') {
        pendingCategoryPickPrompts.delete(from);
        const cmds = getCommands();
        const catMap = collectCategoriesMap(cmds);
        await safeSock.sendMessage(from, { text: buildAllCommandsText(cmds, catMap) }, { quoted: msg });
        continue;
      }

      let matchedCat = null;
      if (!Number.isNaN(numChoice) && numChoice >= 1 && numChoice <= cats.length) {
        matchedCat = cats[numChoice - 1];
      } else {
        matchedCat = cats.find(c => c.toLowerCase() === lowerBody) || null;
      }

      if (matchedCat) {
        pendingCategoryPickPrompts.delete(from);
        const cmds = getCommands();
        const catMap = collectCategoriesMap(cmds);
        const cmdList = catMap.get(matchedCat) || [];
        await safeSock.sendMessage(from, {
          text: cmdList.length
            ? buildSingleCategoryCommandsText(matchedCat, cmdList)
            : `┌ *${toSmallCaps(matchedCat)}*\n└ No commands are currently registered in this category.`
        }, { quoted: msg });
        continue;
      }
    }

    if (!body.startsWith(PREFIX)) continue;

    const phone = getSessionPhone(sock);
    const currentMode = modeModule?.getBotMode
      ? await modeModule.getBotMode(phone)
      : 'public';
    if (currentMode === 'private' && !isOwner) continue;

    const withoutPrefix = body.slice(PREFIX.length).trim();
    const [cmdNameRaw, ...args] = withoutPrefix.split(/\s+/);
    const cmdName = (cmdNameRaw || '').toLowerCase();
    if (!cmdName) continue;

    const cmds = getCommands();
    const target = cmds.get(cmdName) ||
      Array.from(cmds.values()).find(c => c.aliases.includes(cmdName));
    if (!target) continue;

    try {
      await target.execute({
        sock: ['menu', 'cmenu', 'say'].includes(target.name) ? safeSock : styleSock(safeSock, target.name),
        msg,
        from,
        sender: senderJid,
        isOwner,
        args,
        q: args.join(' ').trim(),
        fullText: body,
        commands: cmds
      });
    } catch (err) {
      console.error(`[EXEC ERROR] .${cmdName}:`, err.message);
    }
  }
}

module.exports = {
  loadCommands,
  handleIncomingMessages,
  sendConnectMessage,
  PREFIX,
  invalidateCommandCache
};
