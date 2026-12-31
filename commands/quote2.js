module.exports = {
    name: 'motiv',
    aliases: ['motivation', 'inspire'],
    category: 'PERSONAL',
    description: 'Random motivational quote',
    async execute({ sock, msg, from }) {
        const quotes = [
            "Success is not final, failure is not fatal.",
            "Believe you can and you're halfway there.",
            "The only way to do great work is to love what you do.",
            "Don't watch the clock; do what it does. Keep going.",
            "Your limitation—it's only your imagination.",
            "Push yourself, because no one else is going to do it for you.",
            "Great things never come from comfort zones.",
            "Dream it. Wish it. Do it.",
            "Success doesn't just find you. You have to go out and get it.",
            "The harder you work for something, the greater you'll feel when you achieve it."
        ];
        const q = quotes[Math.floor(Math.random() * quotes.length)];
        await sock.sendMessage(from, { text: `💪 *Motivation*\n\n_${q}_` }, { quoted: msg });
    }
};
