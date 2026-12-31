const axios = require('axios');
module.exports = {
    name: 'joke',
    aliases: ['jokes', 'mazak'],
    category: 'FUN',
    description: 'Random joke',
    async execute({ sock, msg, from }) {
        try {
            const { data } = await axios.get('https://v2.jokeapi.dev/joke/Any?type=single', { timeout: 10000 });
            const joke = data?.joke || 'Joke nahi mila 😅';
            await sock.sendMessage(from, { text: `😂 *ᴊᴏᴋᴇ*\n\n${joke}` }, { quoted: msg });
        } catch {
            const local = [
                'Teacher: Tum late kyun aaye?\nStudent: Sir, sapne mein school aa gaya tha, wapas jaane mein time lag gaya.',
                'Doctor: Aapko 6 mahine zinda rahne hain.\nPatient: Kya karun?\nDoctor: Ek saal ki chhutti le lo.'
            ];
            await sock.sendMessage(from, { text: `😂 *ᴊᴏᴋᴇ*\n\n${local[Math.floor(Math.random()*local.length)]}` }, { quoted: msg });
        }
    }
};
