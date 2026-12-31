const axios = require('axios');

module.exports = {
    name: 'webtozip',
    aliases: ['webzip', 'sitezip', 'urlzip', 'w2z'],
    category: 'TOOLS',
    description: 'Website ko ZIP file mein convert karke bhejta hai',
    async execute({ sock, msg, from, args, q }) {
        const url = (q || args.join(' ') || '').trim();

        // ── Input validation ──────────────────────────────
        if (!url) {
            await sock.sendMessage(from, {
                text:
                    `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ*\n` +
                    `│ Usage:\n` +
                    `│ .webtozip https://example.com\n` +
                    `│ .w2z https://site.com/page\n` +
                    `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
            return;
        }

        if (!/^https?:\/\/\S+$/i.test(url)) {
            await sock.sendMessage(from, {
                text:
                    `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ*\n` +
                    `│ ❌ Invalid URL\n` +
                    `│ http:// ya https:// se shuru karein\n` +
                    `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
            return;
        }

        try {
            await sock.sendMessage(from, {
                text: '⏳ *Website ZIP ban rahi hai... thoda intezar karein*'
            }, { quoted: msg });

            // ── API call (binary download) ────────────────
            const apiUrl = `https://api.omegatech.app/api/tools/webtozip?url=${encodeURIComponent(url)}`;
            const res = await axios.get(apiUrl, {
                timeout: 60000,
                responseType: 'arraybuffer',
                maxContentLength: 100 * 1024 * 1024,
                headers: {
                    'User-Agent': 'Mozilla/5.0',
                    Accept: 'application/zip, application/octet-stream, */*'
                },
                validateStatus: () => true
            });

            // ── Error handling ────────────────────────────
            if (res.status !== 200 || !res.data || res.data.byteLength < 100) {
                let apiErr = `HTTP ${res.status}`;
                try {
                    const json = JSON.parse(Buffer.from(res.data).toString('utf8'));
                    apiErr = json.message || json.error || apiErr;
                } catch (_) {}

                await sock.sendMessage(from, {
                    text:
                        `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ*\n` +
                        `│ ❌ ZIP nahi ban saka\n` +
                        `│ ${String(apiErr).slice(0, 100)}\n` +
                        `│ 🔗 ${url.slice(0, 60)}\n` +
                        `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
                }, { quoted: msg });
                return;
            }

            // ZIP signature check
            const buf = Buffer.from(res.data);
            if (!(buf[0] === 0x50 && buf[1] === 0x4b)) {
                await sock.sendMessage(from, {
                    text:
                        `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ*\n` +
                        `│ ❌ Response ZIP nahi hai\n` +
                        `│ API ne galat data bheja\n` +
                        `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
                }, { quoted: msg });
                return;
            }

            // ── Size check (WhatsApp ~100MB limit) ────────
            if (buf.length > 95 * 1024 * 1024) {
                await sock.sendMessage(from, {
                    text:
                        `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ*\n` +
                        `│ ❌ ZIP 95MB se bada hai\n` +
                        `│ WhatsApp limit cross\n` +
                        `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
                }, { quoted: msg });
                return;
            }

            // ── Filename ──────────────────────────────────
            let host = 'website';
            try { host = new URL(url).hostname.replace(/[^a-z0-9.-]/gi, '_'); } catch (_) {}
            const fileName = `${host}-${Date.now()}.zip`;
            const sizeMB = (buf.length / (1024 * 1024)).toFixed(2);

            // ── ZIP bhejein ───────────────────────────────
            await sock.sendMessage(from, {
                document: buf,
                mimetype: 'application/zip',
                fileName,
                caption:
                    `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ* ✅\n` +
                    `│ 🌐 *URL:* ${url.slice(0, 60)}\n` +
                    `│ 📦 *Size:* ${sizeMB} MB\n` +
                    `│ 📁 *File:* ${fileName}\n` +
                    `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });

        } catch (e) {
            console.error('[webtozip]', e?.message || e);

            let hint = 'Fetch fail';
            if (e.code === 'ECONNABORTED') hint = 'Timeout — site slow ya bahut bari hai';
            else if (e.code === 'ERR_BAD_RESPONSE') hint = 'API response invalid';
            else if (e.response?.status === 413) hint = 'Website too large';

            await sock.sendMessage(from, {
                text:
                    `┌── *ᴡᴇʙ ᴛᴏ ᴢɪᴘ*\n` +
                    `│ ❌ ${hint}\n` +
                    `│ ${String(e?.message || 'error').slice(0, 80)}\n` +
                    `└ *𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*`
            }, { quoted: msg });
        }
    }
};
