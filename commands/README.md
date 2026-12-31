# 📂 Commands Folder - Auto Load System

Yeh folder **auto-load** system use karta hai.

## ✅ Kaise naya command add karein?

1. `_template.js` ko copy karke naya naam do  
   Example: `sticker.js`, `yt.js`, `ban.js`

2. File ke andar yeh cheezein edit karo:

```js
module.exports = {
    name: 'sticker',           // command name (.sticker)
    aliases: ['s', 'stiker'],  // optional
    category: 'MEDIA',         // menu category
    description: 'Make sticker',

    async execute({ sock, msg, from, isOwner, args }) {
        // apna code yahan likho
        await sock.sendMessage(from, { text: 'Hello!' }, { quoted: msg });
    }
};
```

3. File save karo → **Restart ki zaroorat nahi** (hot reload hai)  
   Ya bot restart kar do.

## 🔥 Features

- Naya `.js` file daalne se command **auto menu** mein aa jati hai
- Category ke according group hoti hai
- `.menu` / `.help` / `.fahdii` se menu dikhta hai
- Prefix: `.` (example: `.ping`)

## 📁 Current Commands

| Command   | Category | Description                  |
|-----------|----------|------------------------------|
| `.ping`   | GENERAL  | Check bot speed              |
| `.alive`  | GENERAL  | Check if bot is online       |
| `.owner`  | GENERAL  | Show developer info          |
| `.mode`   | OWNER    | Public / Private mode (owner)|

## ⚠️ Notes

- File name kuch bhi ho sakta hai, important `name` property hai
- `name` aur `execute` function **required** hain
- `_template.js` example ke liye hai, chahein to delete kar do
