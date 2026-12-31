module.exports = {
    name: 'qr',
    aliases: ['toqr', 'qrcode'],
    category: 'PERSONAL',
    description: 'Text ka QR code link',
    async execute({ sock, msg, from, q }) {
        if (!q) return sock.sendMessage(from, { text: '❌ `.qr https://example.com`' }, { quoted: msg });
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(q)}`;
        await sock.sendMessage(from, { image: { url }, caption: '📱 QR Code' }, { quoted: msg });
    }
};
