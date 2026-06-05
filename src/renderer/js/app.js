const App = {
    currentOrder: null,
    currentCaptureSessionId: null,
    currentCaptureUrl: null,
    currentQrDataUrl: null,
    currentEvidencePhotos: [],
    evidenceViewerIndex: -1,
    evidenceViewerTouchStartX: 0,
    evidenceViewerTouchStartY: 0,
    evidencePoller: null,
    sidebarCollapsed: false,
    isDev: false,
    lastEvidenceInfo: null,

    init() {
        this.isDev = !!window.api.runtime?.isDev;
        this.bindEvents();
        this.setupSidebarCollapse();
        this.setupDevPanel();
        this.updateClock();
        setInterval(() => this.updateClock(), 60000);
        this.loadOrders();
    },

    bindEvents() {
        document.querySelectorAll('.nav-item').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.showView(e.currentTarget.dataset.view);
            });
        });

        document.getElementById('btn-search').addEventListener('click', () => this.loadOrders());
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadOrders();
        });

        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => this.toggleSidebarCollapse());
        }

        document.getElementById('order-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveOrder();
        });

        document.getElementById('btn-d-pdf').addEventListener('click', async () => {
            if (this.currentOrder) {
                try {
                    await window.api.pdf.generate(this.currentOrder);
                } catch (e) {
                    alert('Error generando PDF: ' + e.message);
                }
            }
        });

        document.getElementById('btn-d-wa-received').addEventListener('click', () => {
            if (this.currentOrder) window.api.whatsapp.open(this.currentOrder, 'received');
        });

        document.getElementById('btn-d-wa-ready').addEventListener('click', () => {
            if (this.currentOrder) window.api.whatsapp.open(this.currentOrder, 'ready');
        });

        document.getElementById('btn-d-edit').addEventListener('click', () => {
            if (this.currentOrder) this.editOrder(this.currentOrder);
        });

        const btnArchiveOrder = document.getElementById('btn-archive-order');
        const btnTrashOrder = document.getElementById('btn-trash-order');
        const btnRestoreOrder = document.getElementById('btn-restore-order');

        if (btnArchiveOrder) {
            btnArchiveOrder.addEventListener('click', async () => {
                if (this.currentOrder) {
                    await this.archiveCurrentOrder();
                }
            });
        }

        if (btnTrashOrder) {
            btnTrashOrder.addEventListener('click', async () => {
                if (this.currentOrder) {
                    await this.trashCurrentOrder();
                }
            });
        }

        if (btnRestoreOrder) {
            btnRestoreOrder.addEventListener('click', async () => {
                if (this.currentOrder) {
                    await this.restoreCurrentOrder();
                }
            });
        }

        document.getElementById('btn-d-update-status').addEventListener('click', async () => {
            if (this.currentOrder) {
                const newStatus = document.getElementById('d-status-select').value;
                await window.api.orders.update(this.currentOrder.id, { status: newStatus });
                await this.loadOrderDetail(this.currentOrder.id);
            }
        });

        document.getElementById('btn-d-save-dates').addEventListener('click', async () => {
            if (this.currentOrder) {
                await this.saveOrderDates();
            }
        });

        document.getElementById('btn-refresh-warranty').addEventListener('click', async () => {
            if (this.currentOrder) {
                await this.refreshWarranty();
            }
        });

        document.getElementById('btn-d-deliver').addEventListener('click', async () => {
            if (this.currentOrder) {
                if (confirm('¿Seguro que deseas marcar este equipo como ENTREGADO? Se iniciará la garantía.')) {
                    await window.api.orders.deliver(this.currentOrder.id);
                    await this.loadOrderDetail(this.currentOrder.id);
                }
            }
        });

        document.getElementById('btn-start-capture').addEventListener('click', () => this.startEvidenceCapture());
        document.getElementById('btn-close-capture').addEventListener('click', () => this.closeEvidenceCapture());
        document.getElementById('btn-open-evidence-folder').addEventListener('click', () => this.openEvidenceFolder());
        document.getElementById('btn-refresh-evidence').addEventListener('click', () => this.refreshEvidenceInfo());

        const evidenceViewer = document.getElementById('evidence-viewer');
        const evidenceViewerStage = document.getElementById('evidence-viewer-stage');
        const evidenceViewerClose = document.getElementById('btn-evidence-viewer-close');
        const evidenceViewerPrev = document.getElementById('btn-evidence-viewer-prev');
        const evidenceViewerNext = document.getElementById('btn-evidence-viewer-next');

        if (evidenceViewer) {
            evidenceViewer.addEventListener('click', (event) => {
                if (event.target === evidenceViewer || event.target.hasAttribute('data-close-evidence-viewer')) {
                    this.closeEvidenceViewer();
                }
            });
        }

        if (evidenceViewerClose) {
            evidenceViewerClose.addEventListener('click', () => this.closeEvidenceViewer());
        }

        if (evidenceViewerPrev) {
            evidenceViewerPrev.addEventListener('click', () => this.showPreviousEvidencePhoto());
        }

        if (evidenceViewerNext) {
            evidenceViewerNext.addEventListener('click', () => this.showNextEvidencePhoto());
        }

        if (evidenceViewerStage) {
            evidenceViewerStage.addEventListener('touchstart', (event) => {
                const touch = event.changedTouches?.[0];
                if (!touch) return;
                this.evidenceViewerTouchStartX = touch.clientX;
                this.evidenceViewerTouchStartY = touch.clientY;
            }, { passive: true });

            evidenceViewerStage.addEventListener('touchend', (event) => {
                const touch = event.changedTouches?.[0];
                if (!touch || this.evidenceViewerIndex < 0) return;

                const deltaX = touch.clientX - this.evidenceViewerTouchStartX;
                const deltaY = touch.clientY - this.evidenceViewerTouchStartY;
                if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) return;

                if (deltaX < 0) {
                    this.showNextEvidencePhoto();
                } else {
                    this.showPreviousEvidencePhoto();
                }
            }, { passive: true });
        }

        document.addEventListener('keydown', (event) => {
            if (!this.isEvidenceViewerOpen()) return;

            if (event.key === 'Escape') {
                this.closeEvidenceViewer();
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                this.showPreviousEvidencePhoto();
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                this.showNextEvidencePhoto();
            }
        });

        const devCopyUrl = document.getElementById('btn-dev-copy-url');
        const devOpenUrl = document.getElementById('btn-dev-open-url');
        const devRegenerate = document.getElementById('btn-dev-regenerate');
        const devCloseSession = document.getElementById('btn-dev-close-session');

        if (devCopyUrl) {
            devCopyUrl.addEventListener('click', () => this.copyCurrentCaptureUrl());
        }

        if (devOpenUrl) {
            devOpenUrl.addEventListener('click', () => this.openCurrentCaptureUrl());
        }

        if (devRegenerate) {
            devRegenerate.addEventListener('click', () => this.startEvidenceCapture());
        }

        if (devCloseSession) {
            devCloseSession.addEventListener('click', () => this.closeEvidenceCapture());
        }
    },

    setupDevPanel() {
        const panel = document.getElementById('dev-debug-card');
        if (!panel) return;

        panel.hidden = !this.isDev;
        if (!this.isDev) {
            return;
        }

        this.renderDevPanel(null);
    },

    updateClock() {
        const now = new Date();
        document.getElementById('clock').textContent = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },

    setupSidebarCollapse() {
        let collapsed = false;
        try {
            collapsed = localStorage.getItem('flashfix.sidebarCollapsed') === '1';
        } catch (error) {
            collapsed = false;
        }

        this.setSidebarCollapsed(collapsed, false);
    },

    setSidebarCollapsed(collapsed, persist = true) {
        this.sidebarCollapsed = !!collapsed;

        const sidebar = document.querySelector('.sidebar');
        const toggle = document.getElementById('sidebar-toggle');

        if (!sidebar || !toggle) return;

        sidebar.classList.toggle('is-collapsed', this.sidebarCollapsed);
        toggle.setAttribute('aria-expanded', this.sidebarCollapsed ? 'false' : 'true');
        toggle.setAttribute('aria-label', this.sidebarCollapsed ? 'Expandir menú' : 'Contraer menú');
        toggle.title = this.sidebarCollapsed ? 'Expandir menú' : 'Contraer menú';

        const icon = toggle.querySelector('i');
        if (icon) {
            icon.className = this.sidebarCollapsed
                ? 'fa-solid fa-angles-right'
                : 'fa-solid fa-angles-left';
        }

        if (persist) {
            try {
                localStorage.setItem('flashfix.sidebarCollapsed', this.sidebarCollapsed ? '1' : '0');
            } catch (error) {
                // Ignore storage failures in restricted environments.
            }
        }
    },

    toggleSidebarCollapse() {
        this.setSidebarCollapsed(!this.sidebarCollapsed);
    },

    showView(viewId) {
        if (viewId !== 'order-detail') {
            this.clearEvidencePolling();
        }

        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${viewId}`).classList.add('active');

        let title = 'Dashboard';
        if (viewId === 'order-form') {
            title = document.getElementById('form-order-id').value ? 'Editar Orden' : 'Nueva Orden';
        } else if (viewId === 'order-detail') {
            title = 'Detalle de Orden';
        }
        document.getElementById('page-title').textContent = title;

        if (viewId === 'order-form' && !document.getElementById('form-order-id').value) {
            document.getElementById('order-form').reset();
        }

        if (viewId === 'dashboard') {
            this.loadOrders().catch(() => {});
        }
    },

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

    getBadgeClass(status) {
        if (!status) return '';
        return 'status-' + status.toLowerCase().replace(/ /g, '-');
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

    getWarrantyBadgeClass(status) {
        const normalized = String(status || '').toLowerCase();
        if (normalized === 'vigente') return 'warranty-vigente';
        if (normalized === 'vencida') return 'warranty-vencida';
        if (normalized === 'actualizar garantía' || normalized === 'actualizar garantia') return 'warranty-pendiente';
        if (normalized === 'archivada') return 'warranty-archivada';
        if (normalized === 'papelera') return 'warranty-papelera';
        if (normalized === 'cancelada') return 'warranty-sin';
        return 'warranty-sin';
    },

    toDatetimeLocalValue(value) {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';

        const pad = (number) => String(number).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    },

    fromDatetimeLocalValue(value) {
        if (!value) return null;
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return null;
        return date.toISOString();
    },

    formatDateTimeShort(value) {
        if (!value) return '--';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '--';
        return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    },

    getDashboardDate(order) {
        return order?.delivered_at || order?.received_at || order?.created_at || null;
    },

    renderOrderLifecycleActions(order) {
        const archiveButton = document.getElementById('btn-archive-order');
        const trashButton = document.getElementById('btn-trash-order');
        const restoreButton = document.getElementById('btn-restore-order');

        if (!archiveButton || !trashButton || !restoreButton) return;

        const isTrashed = Boolean(order?.trashed_at);
        const isArchived = Boolean(order?.archived_at);

        archiveButton.hidden = isTrashed || isArchived;
        trashButton.hidden = isTrashed;
        restoreButton.hidden = !(isTrashed || isArchived);
    },

    setEvidenceBadge(el, status) {
        if (!el) return;
        el.className = `badge ${this.getEvidenceStatusClass(status)}`;
        el.textContent = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Sin captura';
    },

    async loadOrders() {
        const search = document.getElementById('search-input').value;
        const lifecycle = document.getElementById('lifecycle-filter')?.value || 'active';
        const status = document.getElementById('status-filter').value;

        const filters = {};
        if (search) filters.search = search;
        if (lifecycle) filters.lifecycle = lifecycle;
        if (status) filters.status = status;

        const orders = await window.api.orders.list(filters);
        const tbody = document.getElementById('orders-tbody');
        tbody.innerHTML = '';

        orders.forEach(order => {
            const tr = document.createElement('tr');
            const dashboardDate = this.getDashboardDate(order);
            tr.innerHTML = `
                <td><strong>${order.folio}</strong></td>
                <td>${order.customer_name}</td>
                <td>${order.device_brand} ${order.device_model}</td>
                <td><span class="badge ${this.getBadgeClass(order.status)}">${order.status}</span></td>
                <td><span class="badge ${this.getWarrantyBadgeClass(order.warranty_status)}">${order.warranty_status}</span></td>
                <td>${dashboardDate ? new Date(dashboardDate).toLocaleDateString() : '--'}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="app.loadOrderDetail(${order.id})"><i class="fa-solid fa-eye"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    async saveOrder() {
        const data = {
            customer_name: document.getElementById('f-customer_name').value,
            customer_phone: document.getElementById('f-customer_phone').value,
            device_brand: document.getElementById('f-device_brand').value,
            device_model: document.getElementById('f-device_model').value,
            device_type: document.getElementById('f-device_type').value,
            imei_serial: document.getElementById('f-imei_serial').value,
            reported_issue: document.getElementById('f-reported_issue').value,
            diagnosis: document.getElementById('f-diagnosis').value,
            total_cost: parseFloat(document.getElementById('f-total_cost').value) || 0,
            advance_payment: parseFloat(document.getElementById('f-advance_payment').value) || 0,
            warranty_days: parseInt(document.getElementById('f-warranty_days').value) || 30
        };

        const id = document.getElementById('form-order-id').value;
        try {
            if (id) {
                await window.api.orders.update(parseInt(id), data);
            } else {
                await window.api.orders.create(data);
            }
            this.showView('dashboard');

            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            document.querySelector('.nav-item[data-view="dashboard"]').classList.add('active');
        } catch (e) {
            alert('Error guardando la orden: ' + e.message);
        }
    },

    async loadOrderDetail(id) {
        try {
            this.clearEvidencePolling();
            this.currentOrder = await window.api.orders.get(id);
            this.currentCaptureSessionId = null;
            this.currentCaptureUrl = null;
            this.currentQrDataUrl = null;

            const order = this.currentOrder;
            document.getElementById('d-folio').textContent = `Folio: ${order.folio}`;

            const badge = document.getElementById('d-status-badge');
            badge.textContent = order.status;
            badge.className = `badge ${this.getBadgeClass(order.status)}`;

            document.getElementById('d-customer').textContent = order.customer_name;
            document.getElementById('d-phone').textContent = order.customer_phone;
            document.getElementById('d-device').textContent = `${order.device_brand} ${order.device_model} (${order.device_type})`;
            document.getElementById('d-issue').textContent = order.reported_issue;
            document.getElementById('d-total').textContent = order.total_cost;
            document.getElementById('d-advance').textContent = order.advance_payment ?? '--';
            document.getElementById('d-balance').textContent = order.remaining_balance;
            document.getElementById('d-created-at').textContent = this.formatDateTimeShort(order.created_at);
            document.getElementById('d-delivered-at').value = this.toDatetimeLocalValue(order.delivered_at);
            document.getElementById('d-warranty-until').value = this.toDatetimeLocalValue(order.warranty_until);
            document.getElementById('d-warranty-activated-at').textContent = this.formatDateTimeShort(order.warranty_activated_at);

            document.getElementById('d-status-select').value = order.status;
            this.renderOrderLifecycleActions(order);

            if (order.status === 'Entregado' || order.archived_at || order.trashed_at) {
                document.getElementById('btn-d-deliver').style.display = 'none';
            } else {
                document.getElementById('btn-d-deliver').style.display = 'block';
            }

            this.showView('order-detail');
            this.renderWarrantyRefreshState(order);
            try {
                await this.refreshEvidenceInfo(false);
            } catch (e) {
                console.error(e);
                this.renderEvidenceFallback();
            }
            this.startEvidencePolling();
        } catch (e) {
            alert('Error cargando la orden.');
        }
    },

    editOrder(order) {
        document.getElementById('form-order-id').value = order.id;
        document.getElementById('f-customer_name').value = order.customer_name;
        document.getElementById('f-customer_phone').value = order.customer_phone;
        document.getElementById('f-device_brand').value = order.device_brand;
        document.getElementById('f-device_model').value = order.device_model;
        document.getElementById('f-device_type').value = order.device_type;
        document.getElementById('f-imei_serial').value = order.imei_serial;
        document.getElementById('f-reported_issue').value = order.reported_issue;
        document.getElementById('f-diagnosis').value = order.diagnosis;
        document.getElementById('f-total_cost').value = order.total_cost;
        document.getElementById('f-advance_payment').value = order.advance_payment;
        document.getElementById('f-warranty_days').value = order.warranty_days;

        this.showView('order-form');
    },

    async saveOrderDates() {
        const deliveredAt = document.getElementById('d-delivered-at').value;
        const warrantyUntil = document.getElementById('d-warranty-until').value;

        try {
            await window.api.orders.update(this.currentOrder.id, {
                delivered_at: this.fromDatetimeLocalValue(deliveredAt),
                warranty_until: this.fromDatetimeLocalValue(warrantyUntil)
            });
            await this.loadOrderDetail(this.currentOrder.id);
        } catch (e) {
            alert('No se pudieron guardar las fechas: ' + e.message);
        }
    },

    renderWarrantyRefreshState(order) {
        const banner = document.getElementById('warranty-refresh-banner');
        const note = document.getElementById('warranty-status-note');
        if (!banner) return;

        const needsUpdate = order?.status === 'Entregado' && Number(order?.warranty_needs_update) === 1;
        banner.hidden = !needsUpdate;
        banner.setAttribute('aria-hidden', String(!needsUpdate));
        banner.style.setProperty('display', needsUpdate ? 'flex' : 'none', 'important');

        if (note) {
            note.className = 'warranty-status-note';

            if (order?.status !== 'Entregado') {
                note.classList.add('is-idle');
                note.textContent = 'La garantía se activará cuando la orden se marque como Entregado.';
                return;
            }

            if (needsUpdate) {
                note.classList.add('is-pending');
                note.textContent = 'La fecha de entrega cambió. Actualiza la garantía para recalcular los días de cobertura.';
                return;
            }

            note.classList.add('is-ok');
            note.textContent = 'Garantía actualizada con la fecha de entrega actual. Solo volverá a pedir actualización si cambias esa fecha.';
        }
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

        if (!viewer || !imageEl || !titleEl || !captionEl || !counterEl || !photo) return;

        const label = this.getEvidencePhotoLabel(photo);
        const safePath = photo.image_url || encodeURI(`file:///${String(photo.absolute_path || '').replace(/\\/g, '/')}`);

        imageEl.src = safePath;
        imageEl.alt = label;
        titleEl.textContent = label;
        captionEl.textContent = photo.created_at
            ? this.formatDateTimeShort(photo.created_at)
            : `${this.evidenceViewerIndex + 1} de ${this.currentEvidencePhotos.length}`;
        counterEl.textContent = `${this.evidenceViewerIndex + 1} / ${this.currentEvidencePhotos.length}`;
    },

    async refreshWarranty() {
        try {
            await window.api.orders.refreshWarranty(this.currentOrder.id);
            await this.loadOrderDetail(this.currentOrder.id);
        } catch (e) {
            alert('No se pudo actualizar la garantía: ' + e.message);
        }
    },

    async archiveCurrentOrder() {
        if (!this.currentOrder) return;
        if (!confirm('¿Archivar esta orden? Seguirá disponible en la vista de archivadas.')) return;

        try {
            await window.api.orders.archive(this.currentOrder.id);
            await this.loadOrderDetail(this.currentOrder.id);
            await this.loadOrders().catch(() => {});
        } catch (e) {
            alert('No se pudo archivar la orden: ' + e.message);
        }
    },

    async trashCurrentOrder() {
        if (!this.currentOrder) return;
        if (!confirm('¿Enviar esta orden a la papelera? Se eliminará automáticamente después de 30 días.')) return;

        try {
            await window.api.orders.trash(this.currentOrder.id);
            await this.loadOrderDetail(this.currentOrder.id);
            await this.loadOrders().catch(() => {});
        } catch (e) {
            alert('No se pudo enviar la orden a la papelera: ' + e.message);
        }
    },

    async restoreCurrentOrder() {
        if (!this.currentOrder) return;
        if (!confirm('¿Restaurar esta orden a activa?')) return;

        try {
            await window.api.orders.restore(this.currentOrder.id);
            await this.loadOrderDetail(this.currentOrder.id);
            await this.loadOrders().catch(() => {});
        } catch (e) {
            alert('No se pudo restaurar la orden: ' + e.message);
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
        if (urlEl) urlEl.textContent = message;
        if (warningEl) warningEl.textContent = '';
        if (missingList) missingList.innerHTML = '<li class="is-missing">Genera una captura para ver las fotos faltantes.</li>';
        if (gallery) gallery.innerHTML = '<div class="empty-state">La evidencia aparecerá aquí cuando se suban fotos.</div>';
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

window.app = App;
document.addEventListener('DOMContentLoaded', () => App.init());
