(function () {
    const state = {
        folio: '',
        token: '',
        meta: null,
        cards: new Map()
    };

    const els = {};
    const themeMode = normalizeThemeMode(getQueryParam('theme'));
    applyTheme(themeMode);

    if (themeMode === 'system' && window.matchMedia) {
        const themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const onThemeChange = () => applyTheme('system');
        if (themeQuery.addEventListener) {
            themeQuery.addEventListener('change', onThemeChange);
        } else if (themeQuery.addListener) {
            themeQuery.addListener(onThemeChange);
        }
    }

    function getQueryParam(name) {
        return new URLSearchParams(window.location.search).get(name) || '';
    }

    function normalizeThemeMode(value) {
        const normalized = String(value || '').trim().toLowerCase();
        if (normalized === 'light' || normalized === 'dark' || normalized === 'system') {
            return normalized;
        }
        return 'system';
    }

    function getEffectiveTheme(mode) {
        const normalized = normalizeThemeMode(mode);
        if (normalized === 'system') {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return normalized;
    }

    function applyTheme(mode) {
        const effectiveTheme = getEffectiveTheme(mode);
        const themeLink = document.getElementById('theme-stylesheet');
        if (themeLink) {
            themeLink.disabled = effectiveTheme !== 'dark';
        }
        document.documentElement.dataset.themeMode = normalizeThemeMode(mode);
        document.documentElement.style.colorScheme = effectiveTheme;
        return effectiveTheme;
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

    function releasePreviewUrl(card) {
        const url = card && card.dataset ? card.dataset.previewUrl : '';
        if (url) {
            URL.revokeObjectURL(url);
            card.dataset.previewUrl = '';
        }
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
        card.dataset.uploaded = uploaded ? '1' : '';

        const status = card.querySelector('.photo-status');
        const input = card.querySelector('.photo-input');
        const clearButton = card.querySelector('.clear-button');
        const fileButtonText = card.querySelector('.file-button-text');
        const placeholder = card.querySelector('.preview-placeholder');

        if (status) {
            status.textContent = uploaded ? 'Lista' : 'Pendiente';
        }

        if (input) {
            input.disabled = uploaded;
        }

        if (clearButton) {
            clearButton.disabled = false;
        }

        if (fileButtonText) {
            fileButtonText.textContent = uploaded ? 'Foto capturada' : 'Toca para tomar foto';
        }

        if (placeholder && uploaded) {
            placeholder.textContent = 'Foto subida';
        }

        if (uploaded && remotePhoto) {
            card.dataset.photoId = String(remotePhoto.id);
        }
    }

    function setCardBusy(card, busy) {
        card.classList.toggle('uploading', busy);
        const input = card.querySelector('.photo-input');
        const clearButton = card.querySelector('.clear-button');
        const fileButtonText = card.querySelector('.file-button-text');

        if (input) {
            input.disabled = busy || card.dataset.uploaded === '1';
        }

        if (clearButton) {
            clearButton.disabled = busy;
        }

        if (fileButtonText && !card.classList.contains('uploaded')) {
            fileButtonText.textContent = busy ? 'Subiendo foto...' : 'Toca para tomar foto';
        }
    }

    function clearPreview(card) {
        const preview = card.querySelector('.preview-image');
        const placeholder = card.querySelector('.preview-placeholder');
        const fileButtonText = card.querySelector('.file-button-text');
        releasePreviewUrl(card);
        preview.removeAttribute('src');
        preview.style.display = 'none';
        placeholder.style.display = 'flex';
        card.querySelector('.photo-input').value = '';
        card.dataset.pending = '';
        card._pendingFile = null;
        card.dataset.uploaded = '';
        card.dataset.photoId = '';
        card.classList.remove('uploaded', 'uploading');
        const input = card.querySelector('.photo-input');
        const clearButton = card.querySelector('.clear-button');
        if (input) {
            input.disabled = false;
        }
        if (clearButton) {
            clearButton.disabled = false;
        }
        if (fileButtonText) {
            fileButtonText.textContent = 'Toca para tomar foto';
        }
    }

    async function deleteUploadedPhoto(card) {
        const photoId = card.dataset.photoId;
        if (!photoId) {
            return true;
        }

        setStatus(`Quitando "${card.dataset.photoLabel}" para reemplazarla...`);

        const response = await fetch(`/api/evidencia/${encodeURIComponent(state.folio)}/photo/${encodeURIComponent(photoId)}?token=${encodeURIComponent(state.token)}`, {
            method: 'DELETE'
        });

        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(data.message || 'No se pudo eliminar la foto.');
        }

        return true;
    }

    function setPreview(card, file) {
        const preview = card.querySelector('.preview-image');
        const placeholder = card.querySelector('.preview-placeholder');
        releasePreviewUrl(card);
        const previewUrl = URL.createObjectURL(file);
        card.dataset.previewUrl = previewUrl;
        preview.src = previewUrl;
        preview.style.display = 'block';
        placeholder.style.display = 'none';
        card.dataset.pending = '1';
    }

    function getNextPendingCard(photoType) {
        const required = (state.meta && state.meta.required_photos) || [];
        const currentIndex = required.findIndex(item => item.photo_type === photoType);

        for (let index = currentIndex + 1; index < required.length; index += 1) {
            const nextItem = required[index];
            const nextCard = state.cards.get(nextItem.photo_type);
            if (nextCard && nextCard.dataset.uploaded !== '1') {
                return nextCard;
            }
        }

        return null;
    }

    function focusNextPendingCard(photoType) {
        const nextCard = getNextPendingCard(photoType);
        if (!nextCard) {
            setStatus('Todas las fotos mínimas ya están listas.');
            return null;
        }

        nextCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nextCard.classList.add('focus-next');
        window.setTimeout(() => nextCard.classList.remove('focus-next'), 1400);

        const nextLabel = nextCard.dataset.photoLabel || 'la siguiente foto';
        setStatus(`Listo. Sigue con "${nextLabel}".`);

        return nextCard;
    }

    async function uploadCard(card) {
        const photoType = card.dataset.photoType;
        const input = card.querySelector('.photo-input');
        const file = card._pendingFile || (input.files && input.files[0]);

        if (!file) {
            setStatus('Toca la tarjeta y toma una foto primero.', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('token', state.token);
        formData.append('photo_type', photoType);
        formData.append('image', file);

        card._pendingFile = file;
        setCardBusy(card, true);
        setStatus(`Subiendo "${card.dataset.photoLabel}"...`);

        try {
            const response = await fetch(`/api/evidencia/${encodeURIComponent(state.folio)}/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (!response.ok || !data.ok) {
                throw new Error(data.message || 'No se pudo subir la imagen.');
            }

            card._pendingFile = null;
            updateCardState(card, true, data.photo || null);
            setStatus(`"${card.dataset.photoLabel}" lista.`);
            await loadMeta(true);
            focusNextPendingCard(photoType);
        } catch (error) {
            setStatus(error.message || 'No se pudo subir la foto.', 'error');
        } finally {
            setCardBusy(card, false);
            const fileButtonText = card.querySelector('.file-button-text');
            if (fileButtonText && card.dataset.uploaded !== '1') {
                fileButtonText.textContent = 'Toca para tomar foto';
            }
            input.value = '';
        }
    }

    function buildCards(requiredPhotos, uploadedTypes) {
        state.cards.forEach(releasePreviewUrl);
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
                    card._pendingFile = input.files[0];
                    setPreview(card, input.files[0]);
                    uploadCard(card);
                }
            });

            card.querySelector('.clear-button').addEventListener('click', async () => {
                try {
                    if (card.dataset.uploaded === '1') {
                        await deleteUploadedPhoto(card);
                    }

                    clearPreview(card);
                    await loadMeta(true);
                    setStatus(`Listo. Toma "${item.label}" de nuevo cuando quieras.`);
                } catch (error) {
                    setStatus(error.message || 'No se pudo cambiar la foto.', 'error');
                }
            });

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
            preview.src = photo.image_url || encodeURI(`file:///${String(photo.absolute_path || '').replace(/\\/g, '/')}`);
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
