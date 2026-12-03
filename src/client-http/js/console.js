const output = document.getElementById('output');
const input = document.getElementById('command-input');
const statusBadge = document.getElementById('ws-status');

// Helper to format timestamps
function formatTime(isoString) {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function scrollToBottom() {
    output.scrollTop = output.scrollHeight;
}

function appendLog(entry) {
    const el = document.createElement('div');
    el.className = `log-entry log-${entry.level}`;
    
    const time = entry.timestamp ? formatTime(entry.timestamp) : formatTime(new Date());
    const level = entry.level || 'INFO';
    const message = entry.message || '';

    el.innerHTML = `
        <span class="log-time">[${time}]</span>
        <span class="log-level">[${level}]</span>
        <span class="log-message"></span>
    `;
    
    // Safely insert text
    el.querySelector('.log-message').textContent = message;
    
    output.appendChild(el);
    scrollToBottom();
}

// Clear screen
function clearOutput() {
    output.innerHTML = '';
}

// ─── WebSocket Connection ───────────────────────────────────────────────────
let ws = null;

function connectWs() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${location.host}`;

    ws = new WebSocket(wsUrl);

    ws.addEventListener('open', () => {
        statusBadge.textContent = 'Conectado';
        statusBadge.className = 'connected';
        
        // Identify as console
        ws.send(JSON.stringify({ event: 'console:join' }));
    });

    ws.addEventListener('message', (event) => {
        try {
            const { event: evtName, data } = JSON.parse(event.data);
            if (evtName === 'console:history') {
                clearOutput();
                data.forEach(appendLog);
            } else if (evtName === 'console:log') {
                appendLog(data);
            }
        } catch (_) {}
    });

    ws.addEventListener('close', () => {
        statusBadge.textContent = 'Desconectado';
        statusBadge.className = 'disconnected';
        setTimeout(connectWs, 3000);
    });

    ws.addEventListener('error', () => {
        statusBadge.textContent = 'Error';
        statusBadge.className = 'disconnected';
    });
}

connectWs();

function getCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|;\\s*)' + name.replace(/([.$?*|{}()\\[\\]\\\\/+^])/g, '\\$1') + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
}

let authToken = localStorage.getItem('flashfix.consoleAuthToken') || localStorage.getItem('flashfix.authToken') || getCookie('flashfix_token') || '';

const loginOverlay = document.getElementById('login-overlay');
const consoleApp = document.getElementById('console-app');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const loginSubmit = document.getElementById('login-submit');
const btnText = loginSubmit.querySelector('.btn-text');
const btnLoader = loginSubmit.querySelector('.btn-loader');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');

function showConsole() {
    loginOverlay.classList.add('hidden');
    consoleApp.classList.remove('hidden');
    setTimeout(() => {
        input.focus();
    }, 100);
}

function showLogin() {
    loginOverlay.classList.remove('hidden');
    consoleApp.classList.add('hidden');
    usernameInput.value = '';
    passwordInput.value = '';
    loginError.textContent = '';
    usernameInput.focus();
}

if (authToken) {
    showConsole();
} else {
    showLogin();
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = usernameInput.value;
    const password = passwordInput.value;
    
    loginError.textContent = '';
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline-block';
    loginSubmit.disabled = true;

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const json = await res.json();
        
        if (json.ok) {
            authToken = json.data.token;
            localStorage.setItem('flashfix.consoleAuthToken', authToken);
            appendLog({ level: 'RES', message: 'Sesión iniciada correctamente.', timestamp: new Date().toISOString() });
            showConsole();
        } else {
            loginError.textContent = json.message || 'Usuario o contraseña incorrectos.';
        }
    } catch (err) {
        loginError.textContent = 'Error al conectar con el servidor.';
    } finally {
        btnText.style.display = 'inline-block';
        btnLoader.style.display = 'none';
        loginSubmit.disabled = false;
    }
});

// ─── Command Handling ───────────────────────────────────────────────────────
async function sendCommand(cmd) {
    if (!cmd.trim()) return;

    const safeEcho = cmd.startsWith('login ') ? 'login ***' : cmd;
    // Echo command
    appendLog({ level: 'CMD', message: safeEcho, timestamp: new Date().toISOString() });
    
    if (cmd === 'clear') {
        clearOutput();
        return;
    }

    if (cmd === 'logout') {
        authToken = '';
        localStorage.removeItem('flashfix.consoleAuthToken');
        appendLog({ level: 'RES', message: 'Sesión cerrada.', timestamp: new Date().toISOString() });
        showLogin();
        return;
    }

    if (cmd.startsWith('login ')) {
        const parts = cmd.split(' ');
        const username = parts[1];
        const password = parts.slice(2).join(' ');
        
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const json = await res.json();
            if (json.ok) {
                authToken = json.data.token;
                localStorage.setItem('flashfix.consoleAuthToken', authToken);
                appendLog({ level: 'RES', message: 'Sesión iniciada correctamente. Ahora puedes ejecutar comandos.', timestamp: new Date().toISOString() });
            } else {
                appendLog({ level: 'ERROR', message: json.message || 'Usuario o contraseña incorrectos.', timestamp: new Date().toISOString() });
            }
        } catch (err) {
            appendLog({ level: 'ERROR', message: 'Error al conectar con el servidor para login.', timestamp: new Date().toISOString() });
        }
        return;
    }

    try {
        const headers = { 'Content-Type': 'application/json' };
        if (authToken) {
            headers['Authorization'] = 'Bearer ' + authToken;
        }

        const res = await fetch('/api/server/command', {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({ command: cmd })
        });
        
        const json = await res.json();
        if (json.ok) {
            if (json.data.action === 'clear') {
                clearOutput();
            } else if (json.data.response) {
                appendLog({ level: 'RES', message: json.data.response, timestamp: new Date().toISOString() });
            }
        } else {
            if (res.status === 401 || res.status === 403 || json.message === 'Unauthorized' || json.message === 'Token inválido o expirado.') {
                authToken = '';
                localStorage.removeItem('flashfix.consoleAuthToken');
                appendLog({ level: 'ERROR', message: 'Sesión expirada. Por favor, inicia sesión nuevamente.', timestamp: new Date().toISOString() });
                showLogin();
                return;
            }
            appendLog({ level: 'ERROR', message: json.message || 'Error executing command', timestamp: new Date().toISOString() });
        }
    } catch (err) {
        appendLog({ level: 'ERROR', message: 'Failed to connect to server API', timestamp: new Date().toISOString() });
    }
}

// Commands available
const availableCommands = ['status', 'clients', 'ping', 'backup', 'clear', 'mode', 'exit', 'help', 'login', 'logout'];
const autocompleteSuggestions = document.getElementById('autocomplete-suggestions');
let currentSuggestions = [];
let suggestionIndex = -1;

// History
const commandHistory = [];
let historyIndex = -1;

input.addEventListener('input', () => {
    const val = input.value.trim().toLowerCase();
    if (!val) {
        hideSuggestions();
        return;
    }
    
    currentSuggestions = availableCommands.filter(cmd => cmd.startsWith(val) && cmd !== val);
    
    if (currentSuggestions.length > 0) {
        showSuggestions();
    } else {
        hideSuggestions();
    }
});

function showSuggestions() {
    autocompleteSuggestions.innerHTML = '';
    currentSuggestions.forEach((cmd, idx) => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.textContent = cmd;
        div.addEventListener('click', () => {
            input.value = cmd + ' ';
            input.focus();
            hideSuggestions();
        });
        autocompleteSuggestions.appendChild(div);
    });
    suggestionIndex = -1;
    autocompleteSuggestions.classList.remove('hidden');
}

function hideSuggestions() {
    autocompleteSuggestions.classList.add('hidden');
    currentSuggestions = [];
    suggestionIndex = -1;
}

function updateSuggestionHighlight() {
    const items = autocompleteSuggestions.querySelectorAll('.suggestion-item');
    items.forEach((item, idx) => {
        if (idx === suggestionIndex) {
            item.classList.add('selected');
            item.scrollIntoView({ block: 'nearest' });
        } else {
            item.classList.remove('selected');
        }
    });
}

input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentSuggestions.length > 0) {
            if (e.key === 'ArrowUp') {
                suggestionIndex = suggestionIndex > 0 ? suggestionIndex - 1 : currentSuggestions.length - 1;
            } else {
                suggestionIndex = suggestionIndex < currentSuggestions.length - 1 ? suggestionIndex + 1 : 0;
            }
            updateSuggestionHighlight();
        } else {
            if (commandHistory.length === 0) return;
            if (e.key === 'ArrowUp') {
                if (historyIndex === -1) {
                    historyIndex = commandHistory.length - 1;
                } else if (historyIndex > 0) {
                    historyIndex--;
                }
                input.value = commandHistory[historyIndex];
            } else if (e.key === 'ArrowDown') {
                if (historyIndex !== -1) {
                    if (historyIndex < commandHistory.length - 1) {
                        historyIndex++;
                        input.value = commandHistory[historyIndex];
                    } else {
                        historyIndex = -1;
                        input.value = '';
                    }
                }
            }
        }
    } else if (e.key === 'Tab') {
        e.preventDefault();
        if (currentSuggestions.length > 0) {
            const selected = suggestionIndex >= 0 ? currentSuggestions[suggestionIndex] : currentSuggestions[0];
            input.value = selected + ' ';
            hideSuggestions();
        }
    } else if (e.key === 'Enter') {
        const cmd = input.value;
        if (cmd.trim()) {
            if (commandHistory[commandHistory.length - 1] !== cmd) {
                commandHistory.push(cmd);
            }
            historyIndex = -1;
        }
        input.value = '';
        hideSuggestions();
        sendCommand(cmd);
    }
});

// Focus input whenever clicking on console
consoleApp.addEventListener('click', () => {
    if (window.getSelection().toString()) return;
    input.focus();
});
