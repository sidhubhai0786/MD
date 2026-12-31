const anims = {
    happy: ['😀', '😁', '😂', '🤣', '😊', '😍', '🥰', '😎'],
    heart: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍'],
    angry: ['😠', '😡', '🤬', '😤', '👿'],
    sad: ['😢', '😭', '😞', '😔', '🥺'],
    shy: ['😳', '🤭', '🙈', '😊'],
    hot: ['🔥', '🥵', '💋', '😈']
};
module.exports = {
    name: 'emoji',
    aliases: ['emote', 'reactani'],
    category: 'FUN',
    description: 'Emoji animation: happy heart angry sad shy hot',
    async execute({ sock, msg, from, args }) {
        const key = (args[0] || 'happy').toLowerCase();
        const list = anims[key] || anims.happy;
        let text = list.join(' ');
        await sock.sendMessage(from, { text: `${text}\n\n> .emoji happy|heart|angry|sad|shy|hot` }, { quoted: msg });
    }
};
