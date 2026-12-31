const axios = require('axios');
const fs = require('fs');
const path = require('path');
const config = require('./config');

const GITHUB_TOKEN = config.GITHUB_TOKEN || process.env.GITHUB_TOKEN;
const GITHUB_REPO = config.GITHUB_REPO || process.env.GITHUB_REPO;
const GITHUB_BRANCH = config.GITHUB_BRANCH || process.env.GITHUB_BRANCH || 'main';

const githubApi = axios.create({
    baseURL: 'https://api.github.com',
    headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
    }
});

async function getGitHubFile(filePath) {
    try {
        const url = `/repos/${GITHUB_REPO}/contents/${filePath}`;
        const response = await githubApi.get(url, { params: { ref: GITHUB_BRANCH } });
        if (response.data && response.data.content) {
            return Buffer.from(response.data.content, 'base64').toString('utf8');
        }
        return null;
    } catch (error) {
        return null; 
    }
}

async function saveGitHubFile(filePath, content, message) {
    try {
        let sha = null;
        let existingContent = null;

        try {
            const url = `/repos/${GITHUB_REPO}/contents/${filePath}`;
            const res = await githubApi.get(url, { params: { ref: GITHUB_BRANCH } });
            sha = res.data.sha;
            existingContent = Buffer.from(res.data.content, 'base64').toString('utf8');
        } catch (e) {}

        // Agar content same hai, to GitHub par commit mat bhejo!
        if (existingContent === content) return true; 

        const url = `/repos/${GITHUB_REPO}/contents/${filePath}`;
        const payload = {
            message: message || `Update ${filePath}`,
            content: Buffer.from(content).toString('base64'),
            branch: GITHUB_BRANCH
        };
        if (sha) payload.sha = sha;

        await githubApi.put(url, payload);
        console.log(`[GitHub] 🔄 Backed up: ${filePath}`);
        return true;
    } catch (error) {
        return false;
    }
}

async function restoreSessionsFromGitHub() {
    if (!GITHUB_TOKEN || !GITHUB_REPO) return [];
    const sessionsData = await getGitHubFile('sessions/sessions.json');
    if (!sessionsData) return [];

    const numbers = JSON.parse(sessionsData);
    const restoredPhones = [];

    for (const number of numbers) {
        const credsBase64 = await getGitHubFile(`sessions/users/${number}/creds.json`);
        if (credsBase64) {
            const dir = path.join(__dirname, 'sessions', number);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(path.join(dir, 'creds.json'), credsBase64);
            restoredPhones.push(number);
        }
    }
    return restoredPhones;
}

// 🔥 Backup ab pura folder zip karke nahi, bas creds save karega aur wo bhi tab jab zaroorat ho
async function backupSessionToGitHub(number, force = false) {
    if (!GITHUB_TOKEN || !GITHUB_REPO) return;
    const localDir = path.join(__dirname, 'sessions', number);
    const credsPath = path.join(localDir, 'creds.json');
    
    if (fs.existsSync(credsPath)) {
        const credsContent = fs.readFileSync(credsPath, 'utf8');
        await saveGitHubFile(`sessions/users/${number}/creds.json`, credsContent, `Backup: ${number}`);
        
        let sessionsData = await getGitHubFile('sessions/sessions.json');
        let sessions = sessionsData ? JSON.parse(sessionsData) : [];
        if (!sessions.includes(number)) {
            sessions.push(number);
            await saveGitHubFile('sessions/sessions.json', JSON.stringify(sessions), `Add ${number}`);
        }
    }
}

async function deleteSessionFromGitHub(number) {
    if (!GITHUB_TOKEN || !GITHUB_REPO) return;
    let sessionsData = await getGitHubFile('sessions/sessions.json');
    if (sessionsData) {
        let sessions = JSON.parse(sessionsData);
        sessions = sessions.filter(n => n !== number);
        await saveGitHubFile('sessions/sessions.json', JSON.stringify(sessions), `Remove ${number}`);
    }
}

module.exports = { restoreSessionsFromGitHub, backupSessionToGitHub, deleteSessionFromGitHub };
