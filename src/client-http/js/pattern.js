document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('pattern-canvas');
    const ctx = canvas.getContext('2d');
    const btnClear = document.getElementById('btn-clear');
    const btnSave = document.getElementById('btn-save');
    const folioDisplay = document.getElementById('folio-display');
    const statusMessage = document.getElementById('status-message');

    // Extraer sessionId de la URL: /patron/session/:sessionId
    const pathParts = window.location.pathname.split('/');
    const sessionId = decodeURIComponent(pathParts[pathParts.length - 1]);
    folioDisplay.textContent = '✓ Sesión activa';

    // Configuración del grid
    const cols = 3;
    const rows = 3;
    const padding = 50;
    const pointRadius = 10;
    const selectRadius = 40; // Área táctil generosa
    
    let points = [];
    let selectedNodes = [];
    let isDrawing = false;
    let currentX = 0;
    let currentY = 0;

    // Colores del tema actual
    const style = getComputedStyle(document.body);
    const colorNormal = style.getPropertyValue('--text-muted').trim() || '#64748b';
    const colorSelected = style.getPropertyValue('--primary-color').trim() || '#3b82f6';
    const colorLine = style.getPropertyValue('--primary-color').trim() || '#3b82f6';
    const colorBg = style.getPropertyValue('--bg-primary').trim() || '#0f172a';

    function initPoints() {
        points = [];
        const width = canvas.width - padding * 2;
        const height = canvas.height - padding * 2;
        const stepX = width / (cols - 1);
        const stepY = height / (rows - 1);

        let id = 1;
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                points.push({
                    id: id++,
                    x: padding + col * stepX,
                    y: padding + row * stepY
                });
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = colorBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Dibujar líneas conectadas
        if (selectedNodes.length > 0) {
            ctx.beginPath();
            ctx.strokeStyle = colorLine;
            ctx.lineWidth = 6;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            for (let i = 0; i < selectedNodes.length; i++) {
                const p = points[selectedNodes[i] - 1];
                if (i === 0) {
                    ctx.moveTo(p.x, p.y);
                } else {
                    ctx.lineTo(p.x, p.y);
                }
            }

            // Dibujar línea temporal hasta el dedo
            if (isDrawing) {
                ctx.lineTo(currentX, currentY);
            }
            ctx.stroke();
        }

        // Dibujar puntos
        for (const p of points) {
            const isSelected = selectedNodes.includes(p.id);
            
            // Halo de selección
            if (isSelected) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, pointRadius + 14, 0, Math.PI * 2);
                ctx.fillStyle = colorSelected;
                ctx.globalAlpha = 0.2;
                ctx.fill();
                ctx.globalAlpha = 1.0;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, pointRadius, 0, Math.PI * 2);
            ctx.fillStyle = isSelected ? colorSelected : colorNormal;
            ctx.fill();
        }
    }

    function getTouchPos(e) {
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches ? e.touches[0] : e;
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        return {
            x: (touch.clientX - rect.left) * scaleX,
            y: (touch.clientY - rect.top) * scaleY
        };
    }

    function checkIntersection(x, y) {
        for (const p of points) {
            const dx = p.x - x;
            const dy = p.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < selectRadius && !selectedNodes.includes(p.id)) {
                // Autocompletar nodos intermedios (ej: si salta del 1 al 3, seleccionar el 2)
                if (selectedNodes.length > 0) {
                    const lastId = selectedNodes[selectedNodes.length - 1];
                    const midId = (lastId + p.id) / 2;
                    
                    if (Number.isInteger(midId) && !selectedNodes.includes(midId)) {
                        const midRow = Math.floor((midId - 1) / 3);
                        const midCol = (midId - 1) % 3;
                        const lastRow = Math.floor((lastId - 1) / 3);
                        const lastCol = (lastId - 1) % 3;
                        const currRow = Math.floor((p.id - 1) / 3);
                        const currCol = (p.id - 1) % 3;
                        
                        if (
                            (lastRow === currRow && midRow === currRow) || // Misma fila
                            (lastCol === currCol && midCol === currCol) || // Misma columna
                            (Math.abs(lastRow - currRow) === 2 && Math.abs(lastCol - currCol) === 2 && midRow === 1 && midCol === 1) // Diagonal cruzada
                        ) {
                            selectedNodes.push(midId);
                        }
                    }
                }
                selectedNodes.push(p.id);
            }
        }
    }

    function startDrawing(e) {
        e.preventDefault();
        selectedNodes = [];
        isDrawing = true;
        const pos = getTouchPos(e);
        currentX = pos.x;
        currentY = pos.y;
        checkIntersection(pos.x, pos.y);
        draw();
        updateSaveButton();
    }

    function moveDrawing(e) {
        if (!isDrawing) return;
        e.preventDefault();
        const pos = getTouchPos(e);
        currentX = pos.x;
        currentY = pos.y;
        checkIntersection(pos.x, pos.y);
        draw();
        updateSaveButton();
    }

    function stopDrawing(e) {
        if (!isDrawing) return;
        e.preventDefault();
        isDrawing = false;
        draw();
    }

    function updateSaveButton() {
        btnSave.disabled = selectedNodes.length < 4; // Mínimo 4 puntos para patrón Android
    }

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', moveDrawing, { passive: false });
    canvas.addEventListener('touchend', stopDrawing, { passive: false });
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', moveDrawing);
    window.addEventListener('mouseup', stopDrawing);

    btnClear.addEventListener('click', () => {
        selectedNodes = [];
        isDrawing = false;
        draw();
        updateSaveButton();
    });

    btnSave.addEventListener('click', async () => {
        if (selectedNodes.length < 4) return;
        const patternStr = selectedNodes.join('-');
        
        btnSave.disabled = true;
        btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';

        try {
            const res = await fetch(`/api/pattern/session/${encodeURIComponent(sessionId)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ unlock_pattern: patternStr })
            });
            const data = await res.json();
            
            if (data.ok || data.success) {
                document.querySelector('.actions').style.display = 'none';
                statusMessage.style.display = 'block';
            } else {
                alert('Error al guardar el patrón: ' + (data.message || 'Desconocido'));
                btnSave.disabled = false;
                btnSave.innerHTML = '<i class="fa-solid fa-check"></i> Guardar';
            }
        } catch (err) {
            alert('Error de conexión.');
            btnSave.disabled = false;
            btnSave.innerHTML = '<i class="fa-solid fa-check"></i> Guardar';
        }
    });

    initPoints();
    draw();
});
