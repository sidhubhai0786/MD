const { downloadMediaMessage, getContentType } = require('@whiskeysockets/baileys');

module.exports = {
    name: 'vv',
    aliases: ['viewonce', 'reveal', 'readvo', 'vo'],
    category: 'TOOLS',
    description: 'View-once (one view) media ko normal media mein convert karein (reply karke use karein)',
    async execute({ sock, msg, from }) {
        try {
            const ctx = msg.message?.extendedTextMessage?.contextInfo;
            const quoted = ctx?.quotedMessage;

            if (!quoted) {
                await sock.sendMessage(from, {
                    text: '❌ *View-once media pe reply karke* `.vv` *likho.*\n\n_Image / Video / Audio view-once messages support hain._'
                }, { quoted: msg });
                return;
            }

            // Unwrap viewOnce layers (V1 + V2 + nested)
            let mediaMessage = quoted;
            let isViewOnce = false;

            if (quoted.viewOnceMessage) {
                mediaMessage = quoted.viewOnceMessage.message || quoted.viewOnceMessage;
                isViewOnce = true;
            }
            if (quoted.viewOnceMessageV2) {
                mediaMessage = quoted.viewOnceMessageV2.message || quoted.viewOnceMessageV2;
                isViewOnce = true;
            }
            if (quoted.viewOnceMessageV2Extension) {
                mediaMessage = quoted.viewOnceMessageV2Extension.message || quoted.viewOnceMessageV2Extension;
                isViewOnce = true;
            }

            // Also check nested inside ephemeral / other wrappers
            if (mediaMessage?.ephemeralMessage) {
                mediaMessage = mediaMessage.ephemeralMessage.message || mediaMessage.ephemeralMessage;
            }

            const type = getContentType(mediaMessage) || Object.keys(mediaMessage || {})[0];

            if (!type || !['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage'].includes(type)) {
                // Last try: direct image/video on quoted
                if (quoted.imageMessage || quoted.videoMessage || quoted.audioMessage) {
                    mediaMessage = quoted;
                } else {
                    await sock.sendMessage(from, {
                        text: '❌ Sirf *Image / Video / Audio* view-once pe reply karo.\n\n_Agar normal media hai to already open hai._'
                    }, { quoted: msg });
                    return;
                }
            }

            const mediaMsg = {
                key: {
                    remoteJid: from,
                    id: ctx.stanzaId,
                    fromMe: Boolean(ctx.participant ? false : msg.key.fromMe),
                    participant: ctx.participant || undefined
                },
                message: mediaMessage
            };

            // Some Baileys versions need the full quoted structure for download
            const buffer = await downloadMediaMessage(
                mediaMsg,
                'buffer',
                {},
                { reuploadRequest: sock.updateMediaMessage, logger: console }
            ).catch(async () => {
                // Fallback: try with original quoted
                const fallbackMsg = {
                    key: {
                        remoteJid: from,
                        id: ctx.stanzaId,
                        fromMe: false,
                        participant: ctx.participant
                    },
                    message: quoted
                };
                return await downloadMediaMessage(
                    fallbackMsg,
                    'buffer',
                    {},
                    { reuploadRequest: sock.updateMediaMessage }
                );
            });

            if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 100) {
                await sock.sendMessage(from, {
                    text: '❌ Media download fail. Shayad media expire ho gaya ya network issue.'
                }, { quoted: msg });
                return;
            }

            const caption = '🔓 *View-once opened by 𝐀𝐌𝐀𝐍 𝐌𝐈𝐍𝐈 𝐁𝐎𝐓*';

            if (type === 'imageMessage' || mediaMessage.imageMessage || quoted.imageMessage) {
                await sock.sendMessage(from, {
                    image: buffer,
                    caption
                }, { quoted: msg });
            } else if (type === 'videoMessage' || mediaMessage.videoMessage || quoted.videoMessage) {
                await sock.sendMessage(from, {
                    video: buffer,
                    caption,
                    mimetype: mediaMessage.videoMessage?.mimetype || 'video/mp4'
                }, { quoted: msg });
            } else if (type === 'audioMessage' || mediaMessage.audioMessage) {
                await sock.sendMessage(from, {
                    audio: buffer,
                    mimetype: mediaMessage.audioMessage?.mimetype || 'audio/ogg; codecs=opus',
                    ptt: mediaMessage.audioMessage?.ptt || false
                }, { quoted: msg });
            } else if (type === 'stickerMessage' || mediaMessage.stickerMessage) {
                await sock.sendMessage(from, {
                    sticker: buffer
                }, { quoted: msg });
            } else if (type === 'documentMessage' || mediaMessage.documentMessage) {
                await sock.sendMessage(from, {
                    document: buffer,
                    mimetype: mediaMessage.documentMessage?.mimetype || 'application/octet-stream',
                    fileName: mediaMessage.documentMessage?.fileName || 'opened-file'
                }, { quoted: msg });
            } else {
                await sock.sendMessage(from, {
                    text: '❌ Supported media nahi mila (Image/Video/Audio).'
                }, { quoted: msg });
            }
        } catch (e) {
            console.error('[VV ERROR]', e);
            await sock.sendMessage(from, {
                text: '❌ *VV fail:* ' + (e.message || 'Unknown error') + '\n\n_Try again or check if media is still available._'
            }, { quoted: msg });
        }
    }
};
