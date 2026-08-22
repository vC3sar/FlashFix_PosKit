export const patternCaptureMethods = {
    // Almacena el sessionId único generado al abrir el QR
    _patternSessionId: null,

    setupPatternCapture() {
        const btnCapture = document.getElementById('btn-capture-pattern');
        const modal = document.getElementById('pattern-qr-modal');
        const qrImage = document.getElementById('pattern-qr-image');

        if (btnCapture) {
            btnCapture.addEventListener('click', async () => {
                // Generar un session ID único para esta captura
                this._patternSessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

                try {
                    let baseUrl = location.origin;
                    try {
                        const serverStatus = await window.api.appServer.getStatus();
                        if (serverStatus && serverStatus.baseUrl) {
                            baseUrl = serverStatus.baseUrl;
                        }
                    } catch (_) {}

                    // La URL apunta al sessionId único, NO al folio de la orden
                    const patternUrl = `${baseUrl}/patron/session/${this._patternSessionId}`;

                    const qrDataUrl = await window.api.qr.generateGeneric(patternUrl);
                    if (qrImage) {
                        qrImage.src = qrDataUrl;
                        if (modal) modal.style.display = 'flex';
                    }
                } catch (e) {
                    alert('Error al generar QR: ' + e.message);
                }
            });
        }

        // Listener global para cuando se captura un patrón desde el móvil
        if (window.api.orders?.onPatternCaptured) {
            window.api.orders.onPatternCaptured((data) => {
                // Solo aceptar si el sessionId coincide con el de ESTE formulario
                if (!this._patternSessionId || data.sessionId !== this._patternSessionId) {
                    return; // Ignorar capturas de otras sesiones o formularios
                }

                const { unlock_pattern } = data;

                const input = document.getElementById('f-unlock_pattern');
                if (input) {
                    input.value = unlock_pattern;
                }

                // Limpiar sesión para evitar doble captura
                this._patternSessionId = null;

                if (modal) {
                    modal.style.display = 'none';
                }

                if (window.app && typeof window.app.drawMiniPattern === 'function') {
                    window.app.drawMiniPattern(unlock_pattern, true);
                }
            });
        }

        // Setup UI close events for pattern modal
        const btnClose = document.querySelector('#pattern-qr-modal .btn-secondary');
        const patternModal = document.getElementById('pattern-qr-modal');

        if (btnClose) {
            btnClose.addEventListener('click', () => {
                if (patternModal) patternModal.style.display = 'none';
            });
        }

        if (patternModal) {
            patternModal.addEventListener('click', (e) => {
                if (e.target === patternModal) {
                    patternModal.style.display = 'none';
                }
            });
        }

        // Click en el mini canvas para limpiar

        const miniCanvas = document.getElementById('mini-pattern-canvas');
        if (miniCanvas) {
            miniCanvas.addEventListener('click', () => {
                if (confirm('¿Borrar el patrón actual?')) {
                    const input = document.getElementById('f-unlock_pattern');
                    if (input) input.value = '';
                    if (window.app && typeof window.app.drawMiniPattern === 'function') {
                        window.app.drawMiniPattern('');
                    }
                }
            });
        }
    },

    cancelPatternCapture() {
        this._patternSessionId = null;
        
        // Limpiar input y canvas de patrón si existe
        const input = document.getElementById('f-unlock_pattern');
        if (input) input.value = '';
        
        if (typeof this.drawMiniPattern === 'function') {
            this.drawMiniPattern('');
        }
    },

    drawMiniPattern(pattern, animate = false) {
        const canvas = document.getElementById('mini-pattern-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!pattern) {
            canvas.style.display = 'none';
            return;
        }

        canvas.style.display = 'block';

        const nodes = pattern.split('-').map(Number).filter(n => n >= 1 && n <= 9);
        if (nodes.length === 0) return;

        const padding = 6;
        const size = canvas.width - (padding * 2);
        const step = size / 2;

        const getCoords = (num) => {
            const row = Math.floor((num - 1) / 3);
            const col = (num - 1) % 3;
            return {
                x: padding + (col * step),
                y: padding + (row * step)
            };
        };

        ctx.fillStyle = '#6c757d';
        for (let i = 1; i <= 9; i++) {
            const { x, y } = getCoords(i);
            ctx.beginPath();
            ctx.arc(x, y, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        if (animate) {
            this.animatePatternDrawing(ctx, nodes, getCoords);
        } else {
            ctx.strokeStyle = '#0d6efd';
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            nodes.forEach((node, i) => {
                const { x, y } = getCoords(node);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            ctx.fillStyle = '#0d6efd';
            nodes.forEach((node) => {
                const { x, y } = getCoords(node);
                ctx.beginPath();
                ctx.arc(x, y, 2.5, 0, Math.PI * 2);
                ctx.fill();
            });
        }
    },

    animatePatternDrawing(ctx, nodes, getCoords) {
        ctx.strokeStyle = '#0d6efd';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        let currentNodeIndex = 0;
        let progress = 0;

        const drawFrame = () => {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

            ctx.fillStyle = '#6c757d';
            for (let i = 1; i <= 9; i++) {
                const { x, y } = getCoords(i);
                ctx.beginPath();
                ctx.arc(x, y, 1.5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = '#0d6efd';
            for (let i = 0; i <= currentNodeIndex; i++) {
                const { x, y } = getCoords(nodes[i]);
                ctx.beginPath();
                ctx.arc(x, y, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.beginPath();
            for (let i = 0; i <= currentNodeIndex; i++) {
                const { x, y } = getCoords(nodes[i]);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            if (currentNodeIndex < nodes.length - 1) {
                const start = getCoords(nodes[currentNodeIndex]);
                const end = getCoords(nodes[currentNodeIndex + 1]);

                const currentX = start.x + (end.x - start.x) * progress;
                const currentY = start.y + (end.y - start.y) * progress;

                ctx.lineTo(currentX, currentY);

                progress += 0.05;
                if (progress >= 1) {
                    progress = 0;
                    currentNodeIndex++;
                }
                ctx.stroke();
                requestAnimationFrame(drawFrame);
            } else {
                ctx.stroke();
            }
        };

        requestAnimationFrame(drawFrame);
    }
};
