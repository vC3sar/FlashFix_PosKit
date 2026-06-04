(function () {
    const state = {
        folio: '',
        token: '',
        meta: null,
        cards: new Map()
    };

    const els = {};

    function getQueryParam(name) {
        return new URLSearchParams(window.location.search).get(name) || '';
    }

    function setStatus(message, variant = 'default') {
        els.statusMessage.className = variant === 'error' ? 'error-state' : '';
        els.statusMessage.textContent = message;
    }

    function formatExpiry(dateIso) {
        if (!dateIso) return '--';
        const date = new Date(dateIso);
        return date.toLocaleString([], {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    }

    function setSessionPill(session) {
        if (!session) {
            els.sessionPill.textContent = 'Sesión cerrada';
            els.sessionPill.style.background = 'rgba(255,255,255,0.08)';
            els.sessionPill.style.borderColor = 'rgba(255,255,255,0.12)';
            els.sessionPill.style.color = 'var(--muted)';
            return;
        }

        if (session.status === 'activa') {
            els.sessionPill.textContent = 'Sesión activa';
            els.sessionPill.style.background = 'rgba(34,197,94,0.16)';
            els.sessionPill.style.borderColor = 'rgba(34,197,94,0.24)';
            els.sessionPill.style.color = '#dcfce7';
            return;
        }

        if (session.status === 'vencida') {
            els.sessionPill.textContent = 'Sesión vencida';
            els.sessionPill.style.background = 'rgba(251,191,36,0.16)';
            els.sessionPill.style.borderColor = 'rgba(251,191,36,0.24)';
            els.sessionPill.style.color = '#fef3c7';
            return;
        }

        els.sessionPill.textContent = 'Sesión cerrada';
        els.sessionPill.style.background = 'rgba(255,255,255,0.08)';
        els.sessionPill.style.borderColor = 'rgba(255,255,255,0.12)';
        els.sessionPill.style.color = 'var(--muted)';
    }

    function renderOrder(meta) {
        els.folioValue.textContent = meta.order.folio;
        els.customerValue.textContent = meta.order.customer_name || '--';
        els.deviceValue.textContent = `${meta.order.device_brand || ''} ${meta.order.device_model || ''}`.trim() || '--';
        els.typeValue.textContent = meta.order.device_type || '--';
        els.sessionExpiry.textContent = meta.session ? `Expira: ${formatExpiry(meta.session.expires_at)}` : 'Sin sesión activa';
        setSessionPill(meta.session);
    }

    function updateCardState(card, uploaded, remotePhoto = null) {
        card.classList.toggle('uploaded', uploaded);
        card.querySelector('.photo-status').textContent = uploaded ? 'Subida' : 'Pendiente';
        if (uploaded && remotePhoto) {
            card.dataset.photoId = String(remotePhoto.id);
        }
    }

    function clearPreview(card) {
        const preview = card.querySelector('.preview-image');
        const placeholder = card.querySelector('.preview-placeholder');
        preview.removeAttribute('src');
        preview.style.display = 'none';
        placeholder.style.display = 'flex';
        card.querySelector('.photo-input').value = '';
        card.dataset.pending = '';
    }

    function setPreview(card, file) {
        const preview = card.querySelector('.preview-image');
        const placeholder = card.querySelector('.preview-placeholder');
        const reader = new FileReader();
        reader.onload = () => {
            preview.src = reader.result;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
        card.dataset.pending = '1';
    }

    async function uploadCard(card) {
        const photoType = card.dataset.photoType;
        const input = card.querySelector('.photo-input');
        const file = input.files && input.files[0];

        if (!file) {
            setStatus('Selecciona primero una imagen para subir.', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('token', state.token);
        formData.append('photo_type', photoType);
        formData.append('image', file);

        card.querySelector('.upload-button').disabled = true;
        card.querySelector('.upload-button').textContent = 'Subiendo...';

        try {
            const response = await fetch(`/api/evidencia/${encodeURIComponent(state.folio)}/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (!response.ok || !data.ok) {
                throw new Error(data.message || 'No se pudo subir la imagen.');
            }

            setStatus(`Foto "${card.dataset.photoLabel}" subida correctamente.`);
            await loadMeta(true);
            clearPreview(card);
        } catch (error) {
            setStatus(error.message || 'No se pudo subir la foto.', 'error');
        } finally {
            card.querySelector('.upload-button').disabled = false;
            card.querySelector('.upload-button').textContent = 'Subir foto';
        }
    }

    function buildCards(requiredPhotos, uploadedTypes) {
        els.requiredList.innerHTML = '';
        state.cards.clear();

        requiredPhotos.forEach((item) => {
            const template = document.getElementById('photo-card-template');
            const card = template.content.firstElementChild.cloneNode(true);
            card.dataset.photoType = item.photo_type;
            card.dataset.photoLabel = item.label;
            card.querySelector('.photo-order').textContent = `Paso ${item.order}`;
            card.querySelector('.photo-title').textContent = item.label;

            const input = card.querySelector('.photo-input');
            input.addEventListener('change', () => {
                if (input.files && input.files[0]) {
                    setPreview(card, input.files[0]);
                }
            });

            card.querySelector('.upload-button').addEventListener('click', () => uploadCard(card));
            card.querySelector('.clear-button').addEventListener('click', () => clearPreview(card));

            const uploaded = uploadedTypes.includes(item.photo_type);
            updateCardState(card, uploaded);

            if (uploaded) {
                card.querySelector('.preview-placeholder').textContent = 'Foto ya subida';
            }

            els.requiredList.appendChild(card);
            state.cards.set(item.photo_type, card);
        });
    }

    function renderGallery(photos) {
        if (!photos || photos.length === 0) {
            return;
        }

        state.cards.forEach((card) => {
            const photoType = card.dataset.photoType;
            const photo = photos.find(item => item.photo_type === photoType || item.type === photoType);
            if (!photo) return;

            const preview = card.querySelector('.preview-image');
            const placeholder = card.querySelector('.preview-placeholder');
            preview.src = encodeURI(`file:///${String(photo.absolute_path || '').replace(/\\/g, '/')}`);
            preview.style.display = 'block';
            placeholder.style.display = 'none';
            updateCardState(card, true, photo);
        });
    }

    function renderMeta(meta) {
        state.meta = meta;
        renderOrder(meta);
        setStatus(meta.session ? `Sesión ${meta.session.status}.` : 'Sin sesión activa.');
        buildCards(meta.required_photos || [], meta.uploaded_types || []);
        renderGallery(meta.photos || []);

        if (meta.session && meta.session.status !== 'activa') {
            els.statusMessage.className = 'error-state';
            els.statusMessage.textContent = meta.session.status === 'vencida'
                ? 'La sesión venció. Regresa a la PC para generar un nuevo QR.'
                : 'La sesión fue cerrada. Regresa a la PC para generar un nuevo QR.';
        }
    }

    async function loadMeta(isRefresh = false) {
        try {
            if (!state.folio || !state.token) {
                throw new Error('Folio o token faltante.');
            }

            const response = await fetch(`/api/evidencia/${encodeURIComponent(state.folio)}/meta?token=${encodeURIComponent(state.token)}`);
            const data = await response.json();

            if (!response.ok || !data.ok) {
                throw new Error(data.message || 'No se pudo validar la sesión.');
            }

            renderMeta(data);
        } catch (error) {
            if (!isRefresh) {
                setStatus(`${error.message || 'No se pudo cargar la evidencia.'} Revisa red WiFi, IP local o Firewall de Windows.`, 'error');
            } else {
                setStatus(error.message || 'No se pudo cargar la evidencia.', 'error');
            }
        }
    }

    function setup() {
        els.folioValue = document.getElementById('folio-value');
        els.customerValue = document.getElementById('customer-value');
        els.deviceValue = document.getElementById('device-value');
        els.typeValue = document.getElementById('type-value');
        els.sessionPill = document.getElementById('session-pill');
        els.sessionExpiry = document.getElementById('session-expiry');
        els.statusMessage = document.getElementById('status-message');
        els.requiredList = document.getElementById('required-list');
        els.retryButton = document.getElementById('retry-button');

        const pathParts = window.location.pathname.split('/').filter(Boolean);
        state.folio = decodeURIComponent(pathParts[pathParts.length - 1] || '');
        state.token = getQueryParam('token');

        els.retryButton.addEventListener('click', () => loadMeta(false));

        if (!state.folio || !state.token) {
            els.statusMessage.className = 'error-state';
            els.statusMessage.textContent = 'Falta el folio o el token de captura.';
            return;
        }

        loadMeta(false);
        setInterval(() => loadMeta(true), 5000);
    }

    document.addEventListener('DOMContentLoaded', setup);
})();
