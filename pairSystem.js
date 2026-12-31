const pino = require('pino');
const {
    default: makeWASocket,
    DisconnectReason,
    fetchLatestBaileysVersion,
    fetchLatestWaWebVersion,
    makeCacheableSignalKeyStore,
    Browsers
} = require('@whiskeysockets/baileys');
const { handleIncomingMessages, sendConnectMessage } = require('./commandHandler');
const { initStorage, makeAuthState, listRegisteredPhones, clearPhoneAuth } = require('./mongoStore');
const { restoreSessionsFromGitHub } = require('./githubSession');
const config = require('./config');

const CONNECT_IMAGE_URL = 'https://files.catbox.moe/tt0lav.png';
const activeSockets = new Map();
const pairingStatus = new Map();
const pairingRequested = new Set();
const starting = new Map();
const reconnectAttempts = new Map();
const reconnectTimers = new Map();

// ── NEW: Tracks phones that already got connect message in this run ─
const sessionNotified = new Set();

const MAX_RECONNECT_ATTEMPTS = 12;
const BASE_RECONNECT_MS = 3000;
const MAX_RECONNECT_MS = 120000;

function sanitizeNumber(raw) {
    return String(raw || '').replace(/[^0-9]/g, '');
}

function closeExistingSocket(phone) {
    const timer = reconnectTimers.get(phone);
    if (timer) {
        clearTimeout(timer);
        reconnectTimers.delete(phone);
    }
    const oldSock = activeSockets.get(phone);
    if (oldSock) {
        try {
            oldSock.ev.removeAllListeners();
            oldSock.end(undefined);
        } catch (_) {}
        activeSockets.delete(phone);
    }
}

function clearReconnectState(phone) {
    reconnectAttempts.delete(phone);
    const timer = reconnectTimers.get(phone);
    if (timer) {
        clearTimeout(timer);
        reconnectTimers.delete(phone);
    }
}

async function getResolvedWaVersion() {
    try {
        if (typeof fetchLatestWaWebVersion === 'function') {
            const result = await fetchLatestWaWebVersion({});
            if (result?.version?.length === 3) return result.version;
        }
    } catch (_) {}
    try {
        const result = await fetchLatestBaileysVersion();
        if (result?.version?.length === 3) return result.version;
    } catch (_) {}
    return [2, 3000, 1027934701];
}

function buildCustomPairCode() {
    const RANDOM = '123456789ABCDEFGHJKLMNPQRSTVWXYZ';
    const prefix = String(config.PAIR_CODE_PREFIX || 'AMANHIBA')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 8);
    if (!prefix) return undefined;
    let code = prefix;
    while (code.length < 8) code += RANDOM[Math.floor(Math.random() * RANDOM.length)];
    return code.slice(0, 8);
}

function scheduleReconnect(phone, reason) {
    if (starting.has(phone) || activeSockets.has(phone)) return;

    const attempts = (reconnectAttempts.get(phone) || 0) + 1;
    if (attempts > MAX_RECONNECT_ATTEMPTS) {
        console.log(`[RECONNECT] ${phone} max attempts (${MAX_RECONNECT_ATTEMPTS}) reached. Stopping. Reason: ${reason}`);
        pairingStatus.set(phone, {
            phone,
            status: 'reconnect_failed',
            error: reason,
            updatedAt: Date.now()
        });
        return;
    }

    reconnectAttempts.set(phone, attempts);
    const delay = Math.min(BASE_RECONNECT_MS * Math.pow(1.6, attempts - 1), MAX_RECONNECT_MS);
    const jitter = Math.floor(Math.random() * 800);
    const wait = delay + jitter;

    console.log(`[RECONNECT] ${phone} attempt ${attempts}/${MAX_RECONNECT_ATTEMPTS} in ${Math.round(wait / 1000)}s (${reason})`);

    const existing = reconnectTimers.get(phone);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(() => {
        reconnectTimers.delete(phone);
        startSession(phone, false).catch((err) => {
            console.error(`[RECONNECT FAIL] ${phone}:`, err.message);
            scheduleReconnect(phone, err.message || 'start failed');
        });
    }, wait);

    if (typeof timer.unref === 'function') timer.unref();
    reconnectTimers.set(phone, timer);
}

async function startSession(rawPhone, isFreshPair = false) {
    const phone = sanitizeNumber(rawPhone);
    if (!phone || phone.length < 7 || phone.length > 15) {
        throw new Error('Valid WhatsApp number required');
    }

    if (!isFreshPair && activeSockets.has(phone)) {
        const sock = activeSockets.get(phone);
        if (sock.user) return getSessionStatus(phone);
    }
    if (starting.has(phone)) return starting.get(phone);

    const task = (async () => {
        if (isFreshPair) {
            closeExistingSocket(phone);
            clearReconnectState(phone);
            pairingRequested.delete(phone);
            sessionNotified.delete(phone); // reset on fresh pair
            await clearPhoneAuth(phone);
        }

        const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });
        const { state, saveCreds } = await makeAuthState(phone);
        const version = await getResolvedWaVersion();
        pairingStatus.set(phone, {
            phone,
            status: 'connecting',
            code: null,
            updatedAt: Date.now()
        });

        const sock = makeWASocket({
            version,
            logger,
            printQRInTerminal: false,
            browser: Browsers.ubuntu('Chrome'),
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, logger)
            },
            generateHighQualityLinkPreview: false,
            syncFullHistory: false,
            markOnlineOnConnect: true,
            connectTimeoutMs: 60000,
            defaultQueryTimeoutMs: 60000,
            keepAliveIntervalMs: 25000,
            getMessage: async () => undefined,
            emitOwnEvents: false,
            fireInitQueries: false
        });

        activeSockets.set(phone, sock);

        sock.ev.on('creds.update', async () => {
            try {
                if (typeof saveCreds === 'function') await saveCreds();
            } catch (_) {}
        });

        if (!state.creds.registered && !pairingRequested.has(phone)) {
            pairingRequested.add(phone);
            setTimeout(async () => {
                if (activeSockets.get(phone) !== sock) return;
                try {
                    const rawCode = await sock.requestPairingCode(phone, buildCustomPairCode());
                    const code = String(rawCode || '').trim().toUpperCase();
                    pairingStatus.set(phone, {
                        phone,
                        status: 'pairing_ready',
                        code,
                        updatedAt: Date.now()
                    });
                } catch (err) {
                    pairingRequested.delete(phone);
                    pairingStatus.set(phone, {
                        phone,
                        status: 'error',
                        error: err.message,
                        updatedAt: Date.now()
                    });
                }
            }, 1800);
        }

        sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
            if (activeSockets.get(phone) !== sock) return;

            if (connection === 'open') {
                clearReconnectState(phone);
                pairingStatus.set(phone, {
                    phone,
                    status: 'connected',
                    code: pairingStatus.get(phone)?.code || null,
                    updatedAt: Date.now()
                });
                console.log(`[CONNECTED] ${phone} online`);

                // ── FIX: Send connect message on fresh pair, restore, or reconnect ──
                // Only skip if we already sent in this same process run.
                if (!sessionNotified.has(phone)) {
                    sessionNotified.add(phone);
                    setTimeout(async () => {
                        try {
                            await sendConnectMessage(sock, phone, CONNECT_IMAGE_URL);
                            console.log(`[CONNECT MSG] Sent to ${phone}`);
                        } catch (err) {
                            console.warn(`[CONNECT MSG FAIL] ${phone}:`, err.message);
                        }
                    }, 2000); // small delay ensures socket is fully ready
                }
            } else if (connection === 'close') {
                const statusCode = lastDisconnect?.error?.output?.statusCode;
                const errMsg = lastDisconnect?.error?.message || String(statusCode || 'unknown');
                activeSockets.delete(phone);

                const loggedOut =
                    statusCode === DisconnectReason.loggedOut ||
                    statusCode === 401 ||
                    statusCode === 403;

                if (loggedOut) {
                    clearReconnectState(phone);
                    pairingRequested.delete(phone);
                    sessionNotified.delete(phone); // allow notify on next pair
                    await clearPhoneAuth(phone).catch(() => {});
                    pairingStatus.set(phone, {
                        phone,
                        status: 'logged_out',
                        updatedAt: Date.now()
                    });
                    console.log(`[LOGGED OUT] ${phone} — re-pair required`);
                } else {
                    pairingStatus.set(phone, {
                        phone,
                        status: 'reconnecting',
                        updatedAt: Date.now()
                    });
                    console.log(`[DISCONNECTED] ${phone} code=${statusCode} — auto reconnect`);
                    scheduleReconnect(phone, errMsg);
                }
            }
        });

        sock.ev.on('messages.upsert', (event) => {
            handleIncomingMessages(sock, event).catch(() => {});
        });

        // Welcome / Goodbye + basic antilink support
        sock.ev.on('group-participants.update', async (update) => {
            try {
                const { id, participants, action } = update;
                if (!id || !participants?.length) return;

                const { getSetting } = require('./mongoStore');
                const botPhone = phone;

                if (action === 'add') {
                    const welcome = await getSetting(botPhone, 'welcome_msg', 'Welcome to the group! 🎉');
                    for (const p of participants) {
                        const mention = '@' + p.split('@')[0];
                        const text = String(welcome).replace(/@user/gi, mention).replace(/{user}/gi, mention);
                        await sock.sendMessage(id, {
                            text: text,
                            mentions: [p]
                        }).catch(() => {});
                    }
                } else if (action === 'remove') {
                    const goodbye = await getSetting(botPhone, 'goodbye_msg', 'Goodbye! 👋');
                    for (const p of participants) {
                        const mention = '@' + p.split('@')[0];
                        const text = String(goodbye).replace(/@user/gi, mention).replace(/{user}/gi, mention);
                        await sock.sendMessage(id, {
                            text: text,
                            mentions: [p]
                        }).catch(() => {});
                    }
                }
            } catch (e) {
                console.error('[GROUP PARTICIPANTS]', e.message);
            }
        });

        return pairingStatus.get(phone);
    })();

    starting.set(phone, task);
    try {
        return await task;
    } finally {
        starting.delete(phone);
    }
}

function getSessionStatus(rawPhone) {
    const phone = sanitizeNumber(rawPhone);
    return pairingStatus.get(phone) || { phone, status: 'idle' };
}

async function restoreSavedSessions() {
    await initStorage();
    try {
        await restoreSessionsFromGitHub();
    } catch (err) {
        console.error('[GITHUB RESTORE]', err.message);
    }
    const phones = await listRegisteredPhones();
    console.log(`[RESTORE] Found ${phones.length} saved session(s)`);
    for (const phone of phones) {
        startSession(phone, false).catch((err) => {
            console.error(`[RESTORE FAIL] ${phone}:`, err.message);
        });
        await new Promise((resolve) => setTimeout(resolve, 2500));
    }
    return phones.length;
}

async function restartAllSessions() {
    const phones = new Set([...activeSockets.keys(), ...(await listRegisteredPhones())]);
    for (const phone of phones) {
        closeExistingSocket(phone);
        clearReconnectState(phone);
        sessionNotified.delete(phone); // reset so connect msg fires again
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
    for (const phone of phones) {
        startSession(phone, false).catch(() => {});
        await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    return phones.size;
}

function getActivePhones() {
    return [...activeSockets.keys()];
}

module.exports = {
    sanitizeNumber,
    startSession,
    getSessionStatus,
    restoreSavedSessions,
    restartAllSessions,
    getActivePhones
};
