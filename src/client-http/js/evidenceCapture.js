export const evidenceMethods = {
    clearEvidencePolling() {
        if (this.evidencePoller) {
            clearInterval(this.evidencePoller);
            this.evidencePoller = null;
        }
    },

    startEvidencePolling() {
        this.clearEvidencePolling();
        this.evidencePoller = setInterval(() => {
            if (this.currentOrder && document.getElementById('view-order-detail').classList.contains('active')) {
                this.refreshEvidenceInfo(true).catch(() => {});
            }
        }, 2000);
    },

    getEvidenceStatusClass(status) {
        if (!status) return 'evidence-status--cerrada';
        return `evidence-status--${String(status).toLowerCase()}`;
    },

    getEvidencePhotoLabel(photo) {
        const rawType = String(photo?.label || photo?.photo_type || photo?.type || 'foto');
        const lookup = {
            'frente-del-equipo': 'Frente del equipo',
            'parte-trasera': 'Parte trasera',
            'danio-visible': 'Daño visible',
            'despues-de-reparar': 'Después de reparar',
            'tapa-superior': 'Tapa superior',
            'teclado': 'Teclado',
            'frente': 'Frente',
            'foto-principal': 'Foto principal'
        };

        return lookup[rawType] || rawType.replace(/-/g, ' ');
    },

    setEvidenceBadge(el, status) {
        if (!el) return;
        el.className = `badge ${this.getEvidenceStatusClass(status)}`;
        el.textContent = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Sin captura';
    },

    setQrPlaceholder(message, visible) {
        const placeholder = document.getElementById('evidence-qr-placeholder');
        if (!placeholder) return;

        const text = placeholder.querySelector('p');
        if (text && message) {
            text.textContent = message;
        }

        placeholder.style.display = visible ? 'flex' : 'none';
    },

    isEvidenceViewerOpen() {
        const viewer = document.getElementById('evidence-viewer');
        return Boolean(viewer && !viewer.hidden);
    },

    openEvidenceViewer(index) {
        if (!this.currentEvidencePhotos.length) return;

        const viewer = document.getElementById('evidence-viewer');
        if (!viewer) return;

        const nextIndex = Math.max(0, Math.min(index, this.currentEvidencePhotos.length - 1));
        this.evidenceViewerIndex = nextIndex;
        this.renderEvidenceViewer();

        viewer.hidden = false;
        document.body.classList.add('evidence-viewer-open');
    },

    closeEvidenceViewer() {
        const viewer = document.getElementById('evidence-viewer');
        if (viewer) {
            viewer.hidden = true;
        }

        this.evidenceViewerIndex = -1;
        document.body.classList.remove('evidence-viewer-open');
    },

    showPreviousEvidencePhoto() {
        if (!this.currentEvidencePhotos.length) return;
        if (this.evidenceViewerIndex < 0) return;

        const previousIndex = (this.evidenceViewerIndex - 1 + this.currentEvidencePhotos.length) % this.currentEvidencePhotos.length;
        this.evidenceViewerIndex = previousIndex;
        this.renderEvidenceViewer();
    },

    showNextEvidencePhoto() {
        if (!this.currentEvidencePhotos.length) return;
        if (this.evidenceViewerIndex < 0) return;

        const nextIndex = (this.evidenceViewerIndex + 1) % this.currentEvidencePhotos.length;
        this.evidenceViewerIndex = nextIndex;
        this.renderEvidenceViewer();
    },

    renderEvidenceViewer() {
        const viewer = document.getElementById('evidence-viewer');
        const imageEl = document.getElementById('evidence-viewer-image');
        const titleEl = document.getElementById('evidence-viewer-title');
        const captionEl = document.getElementById('evidence-viewer-caption');
        const counterEl = document.getElementById('evidence-viewer-counter');
        const photo = this.currentEvidencePhotos[this.evidenceViewerIndex];

        if (!viewer || !imageEl || !photo) return;

        const safePath = photo.image_url || encodeURI(`file:///${String(photo.absolute_path || '').replace(/\\/g, '/')}`);
        imageEl.src = safePath;

        if (titleEl) {
            titleEl.textContent = this.getEvidencePhotoLabel(photo).toUpperCase();
        }

        if (captionEl) {
            captionEl.textContent = `Subida el ${this.formatDateTimeShort(photo.created_at)} · ${(photo.size_bytes / 1024).toFixed(1)} KB`;
        }

        if (counterEl) {
            counterEl.textContent = `${this.evidenceViewerIndex + 1} de ${this.currentEvidencePhotos.length}`;
        }
    },

    async startEvidenceCapture() {
        if (!this.currentOrder) return;

        try {
            const info = await window.api.evidenceCapture.start(this.currentOrder.id);
            this.currentCaptureSessionId = info.session?.id || null;
            this.currentCaptureUrl = info.capture_url || null;
            this.currentQrDataUrl = info.qr_data_url || null;
            this.lastEvidenceInfo = info;
            await this.refreshEvidenceInfo(true);
        } catch (e) {
            alert('No se pudo iniciar la captura: ' + e.message);
        }
    },

    async closeEvidenceCapture() {
        if (!this.currentOrder) return;

        try {
            await window.api.evidenceCapture.close(this.currentOrder.id);
            this.currentCaptureSessionId = null;
            this.currentCaptureUrl = null;
            this.currentQrDataUrl = null;
            this.lastEvidenceInfo = null;
            await this.refreshEvidenceInfo(false);
        } catch (e) {
            alert('No se pudo cerrar la captura: ' + e.message);
        }
    },

    async openEvidenceFolder() {
        if (!this.currentOrder) return;

        try {
            await window.api.evidenceCapture.openFolder(this.currentOrder.id);
        } catch (e) {
            alert('No se pudo abrir la carpeta de evidencias: ' + e.message);
        }
    },

    async deleteEvidencePhoto(photoId) {
        if (!confirm('¿Eliminar esta foto?')) return;

        try {
            await window.api.evidenceCapture.deletePhoto(photoId);
            await this.refreshEvidenceInfo(true);
        } catch (e) {
            alert('No se pudo eliminar la foto: ' + e.message);
        }
    },

    async refreshEvidenceInfo(keepQr = true) {
        if (!this.currentOrder) return null;

        const info = await window.api.evidenceCapture.getInfo(this.currentOrder.id);
        const session = info.session || null;
        this.lastEvidenceInfo = info;

        if (!session || session.status !== 'activa') {
            this.currentQrDataUrl = null;
            this.currentCaptureUrl = null;
            this.currentCaptureSessionId = null;
        } else if (this.currentCaptureSessionId && session.id !== this.currentCaptureSessionId) {
            this.currentQrDataUrl = null;
            this.currentCaptureUrl = null;
            this.currentCaptureSessionId = session.id;
        } else if (this.currentCaptureSessionId == null && !keepQr) {
            this.currentQrDataUrl = null;
            this.currentCaptureUrl = null;
        }

        this.renderEvidenceInfo(info);
        this.renderDevPanel(info);
        return info;
    },

    async copyCurrentCaptureUrl() {
        const url = this.currentCaptureUrl || this.lastEvidenceInfo?.capture_url || this.lastEvidenceInfo?.server?.base_url;
        if (!url) {
            alert('No hay URL de captura disponible.');
            return;
        }

        await navigator.clipboard.writeText(url);
    },

    async openCurrentCaptureUrl() {
        const url = this.currentCaptureUrl || this.lastEvidenceInfo?.capture_url;
        if (!url) {
            alert('No hay URL de captura disponible todavía. Genera el QR primero.');
            return;
        }

        await window.api.system.openExternal(url);
    },

    renderEvidenceInfo(info) {
        const session = info.session || null;
        const status = session ? session.status : 'cerrada';
        const statusEl = document.getElementById('evidence-session-status');
        const detailStatusEl = document.getElementById('evidence-session-detail-status');
        const qrImg = document.getElementById('evidence-qr-image');
        const urlEl = document.getElementById('evidence-capture-url');
        const warningEl = document.getElementById('evidence-network-warning');
        const missingList = document.getElementById('evidence-missing-list');
        const gallery = document.getElementById('evidence-gallery');
        const hasActiveQr = Boolean(session && session.status === 'activa' && this.currentQrDataUrl);

        this.setEvidenceBadge(statusEl, status);
        if (detailStatusEl) detailStatusEl.textContent = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Sin captura';

        if (warningEl) {
            warningEl.textContent = info.server?.warning || '';
        }

        if (hasActiveQr) {
            qrImg.src = this.currentQrDataUrl;
            qrImg.style.display = 'block';
            this.setQrPlaceholder('Toca el botón de capturar evidencia para mostrar un QR.', false);
            urlEl.textContent = this.currentCaptureUrl || `${info.server?.base_url || ''}/evidencia/${info.order?.folio || ''}`;
        } else {
            qrImg.removeAttribute('src');
            qrImg.style.display = 'none';
            this.setQrPlaceholder('Toca el botón de capturar evidencia para mostrar un QR.', true);
            urlEl.textContent = session && session.status === 'activa'
                ? 'Sesión activa, pero el QR debe regenerarse con el botón principal.'
                : 'Sin sesión activa';
        }

        const required = info.required_photos || [];
        missingList.innerHTML = '';
        required.forEach(item => {
            const li = document.createElement('li');
            li.className = item.uploaded ? 'is-uploaded' : 'is-missing';
            li.textContent = `${item.label}${item.uploaded ? ' - subida' : ' - pendiente'}`;
            missingList.appendChild(li);
        });

        const photos = info.all_photos || info.photos || [];
        this.currentEvidencePhotos = photos;
        this.evidenceViewerIndex = photos.length ? Math.min(this.evidenceViewerIndex, photos.length - 1) : -1;
        gallery.innerHTML = '';

        if (photos.length === 0) {
            this.closeEvidenceViewer();
            gallery.innerHTML = '<div class="empty-state">Aún no hay fotos subidas.</div>';
            return;
        }

        if (this.isEvidenceViewerOpen() && this.evidenceViewerIndex >= 0) {
            this.renderEvidenceViewer();
        }

        photos.forEach((photo, index) => {
            const div = document.createElement('div');
            div.className = 'evidence-item';
            const safePath = photo.image_url || encodeURI(`file:///${String(photo.absolute_path || '').replace(/\\/g, '/')}`);
            const label = this.getEvidencePhotoLabel(photo);
            div.innerHTML = `
                <img src="${safePath}" alt="${label}">
                <div class="evidence-label">${label.toUpperCase()}</div>
                <div class="evidence-item-actions">
                    <button class="btn btn-sm btn-secondary" data-action="replace">Reemplazar</button>
                    <button class="btn btn-sm btn-danger" data-action="delete">Eliminar</button>
                </div>
            `;

            const image = div.querySelector('img');
            if (image) {
                image.addEventListener('click', () => this.openEvidenceViewer(index));
            }

            div.querySelector('[data-action="delete"]').addEventListener('click', (event) => {
                event.stopPropagation();
                this.deleteEvidencePhoto(photo.id);
            });

            div.querySelector('[data-action="replace"]').addEventListener('click', (event) => {
                event.stopPropagation();
                this.deleteEvidencePhoto(photo.id);
            });

            gallery.appendChild(div);
        });
    },

    renderEvidenceFallback(message = 'Sin sesión activa') {
        this.setEvidenceBadge(document.getElementById('evidence-session-status'), 'cerrada');
        const detailStatusEl = document.getElementById('evidence-session-detail-status');
        const qrImg = document.getElementById('evidence-qr-image');
        const urlEl = document.getElementById('evidence-capture-url');
        const warningEl = document.getElementById('evidence-network-warning');
        const missingList = document.getElementById('evidence-missing-list');
        const gallery = document.getElementById('evidence-gallery');

        if (detailStatusEl) detailStatusEl.textContent = 'Sin captura';
        if (qrImg) {
            qrImg.removeAttribute('src');
            qrImg.style.display = 'none';
        }
        this.currentEvidencePhotos = [];
        this.closeEvidenceViewer();
        this.setQrPlaceholder('Toca el botón de capturar evidencia para mostrar un QR.', true);

        if (warningEl) warningEl.textContent = '';
        if (missingList) missingList.innerHTML = '';
        if (gallery) gallery.innerHTML = '<div class="empty-state">Sin sesión activa</div>';
        if (urlEl) urlEl.textContent = 'Sin sesión activa';
    },

    renderDevPanel(info) {
        const panel = document.getElementById('dev-debug-card');
        if (!panel) return;

        panel.hidden = !this.isDev;
        if (!this.isDev) return;

        const serverUrlEl = document.getElementById('dev-server-url');
        const localIpEl = document.getElementById('dev-local-ip');
        const portEl = document.getElementById('dev-port');
        const sessionStateEl = document.getElementById('dev-session-state');
        const captureUrlEl = document.getElementById('dev-capture-url');
        const networkWarningEl = document.getElementById('dev-network-warning');

        const server = info?.server || this.lastEvidenceInfo?.server || {};
        const order = this.currentOrder || info?.order || {};
        const session = info?.session || this.lastEvidenceInfo?.session || null;

        const serverUrl = server.base_url || '--';
        const localIp = serverUrl !== '--' ? serverUrl.replace(/^https?:\/\//, '').split(':')[0] : '--';
        const port = server.port || '--';
        const sessionState = session ? `${session.status} (id: ${session.id})` : 'Sin sesión';
        const captureUrl = this.currentCaptureUrl || info?.capture_url || this.lastEvidenceInfo?.capture_url || 'No generado todavía';

        if (serverUrlEl) serverUrlEl.textContent = serverUrl;
        if (localIpEl) localIpEl.textContent = localIp;
        if (portEl) portEl.textContent = port;
        if (sessionStateEl) sessionStateEl.textContent = sessionState;
        if (captureUrlEl) captureUrlEl.textContent = captureUrl;
        if (networkWarningEl) {
            networkWarningEl.textContent = server.warning || '';
        }
    }
};
