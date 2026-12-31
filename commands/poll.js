module.exports = {
    name: 'poll',
    aliases: ['vote', 'createpoll', 'polling'],
    category: 'GROUP',
    description: 'WhatsApp poll / vote create karein',
    async execute({ sock, msg, from, args, q }) {
        // Usage: .poll Question | Option1 | Option2 | Option3
        // or .poll Question | opt1, opt2, opt3

        const text = (q || args.join(' ') || '').trim();

        if (!text || !text.includes('|')) {
            await sock.sendMessage(from, {
                text:
                    '📊 *POLL / VOTE CREATE*\n\n' +
                    '*Usage:*\n' +
                    '`.poll Question | Option1 | Option2 | Option3`\n\n' +
                    '*Example:*\n' +
                    '`.poll Best language? | JavaScript | Python | Go`\n\n' +
                    '_Minimum 2 options, maximum 12 options._'
            }, { quoted: msg });
            return;
        }

        const parts = text.split('|').map(p => p.trim()).filter(Boolean);

        if (parts.length < 3) {
            await sock.sendMessage(from, {
                text: '❌ Kam se kam *1 question + 2 options* chahiye.\n\nExample: `.poll Favourite? | Tea | Coffee`'
            }, { quoted: msg });
            return;
        }

        const question = parts[0].slice(0, 255);
        let options = parts.slice(1).map(o => o.slice(0, 100)).filter(o => o.length > 0);

        // Also support comma separated options in last parts
        if (options.length === 1 && options[0].includes(',')) {
            options = options[0].split(',').map(o => o.trim()).filter(Boolean);
        }

        if (options.length < 2) {
            await sock.sendMessage(from, {
                text: '❌ Kam se kam 2 options chahiye.'
            }, { quoted: msg });
            return;
        }

        if (options.length > 12) {
            options = options.slice(0, 12);
        }

        try {
            await sock.sendMessage(from, {
                poll: {
                    name: question,
                    values: options,
                    selectableCount: 1
                }
            }, { quoted: msg });
        } catch (e) {
            console.error('[POLL ERROR]', e);
            // Fallback text poll
            let fallback = `📊 *POLL*\n\n*${question}*\n\n`;
            options.forEach((opt, i) => {
                fallback += `${i + 1}. ${opt}\n`;
            });
            fallback += '\n_Reply with number to vote (manual)._';
            await sock.sendMessage(from, { text: fallback }, { quoted: msg });
        }
    }
};
