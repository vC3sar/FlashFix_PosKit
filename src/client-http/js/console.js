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

let authToken = localStorage.getItem('flashfix.consoleAuthToken') || '';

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
            appendLog({ level: 'ERROR', message: json.message || 'Error executing command', timestamp: new Date().toISOString() });
        }
    } catch (err) {
        appendLog({ level: 'ERROR', message: 'Failed to connect to server API', timestamp: new Date().toISOString() });
    }
}

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const cmd = input.value;
        input.value = '';
        sendCommand(cmd);
    }
});

// Focus input whenever clicking on console
document.addEventListener('click', () => {
    input.focus();
});
