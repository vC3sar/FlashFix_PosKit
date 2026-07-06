const App = {
    currentOrder: null,
    currentCaptureSessionId: null,
    currentCaptureUrl: null,
    currentQrDataUrl: null,
    currentEvidencePhotos: [],
    currentPayments: [],
    currentSale: null,
    saleCart: [],
    currentSettingsCounts: null,
    orderSearchTimer: null,
    salesSearchTimer: null,
    backupSettings: null,
    backupItems: [],
    pendingBackupRestoreId: null,
    backupRefreshTimer: null,
    backupOperationInProgress: false,
    currentAppSettings: {
        business_name: 'ReparaCell Cabada',
        theme_mode: 'system'
    },
    evidenceViewerIndex: -1,
    evidenceViewerTouchStartX: 0,
    evidenceViewerTouchStartY: 0,
    evidencePoller: null,
    sidebarCollapsed: false,
    currentChartType: 'line',
    currentPaymentViewType: 'list',
    isDev: false,
    lastEvidenceInfo: null,

    init() {
        this.isDev = !!window.api.runtime?.isDev;
        this.applyThemeMode(this.getStoredThemeMode());
        
        // Cargar últimos estados guardados
        this.currentChartType = localStorage.getItem('currentChartType') || 'line';
        this.currentPaymentViewType = localStorage.getItem('currentPaymentViewType') || 'list';

        if (window.api.backup?.onStatus) {
            window.api.backup.onStatus((payload) => {
                if (!payload?.message) return;
                this.renderBackupStatus(payload.message, payload.variant || 'info');
            });
        }
        this.bindEvents();
        
        // Sincronizar clases activas en botones
        document.querySelectorAll('.btn-chart-type').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === this.currentChartType);
        });
        document.querySelectorAll('.btn-payment-view').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === this.currentPaymentViewType);
        });

        this.setupSidebarCollapse();
        this.setupDevPanel();
        this.setupSystemThemeListener();
        this.loadAppSettings().catch(() => {});
        this.updateClock();
        setInterval(() => this.updateClock(), 60000);
        this.showView('overview');
    },

    bindEvents() {
        document.querySelectorAll('.nav-item').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const targetView = e.currentTarget.dataset.view;
                if (targetView === 'order-form') {
                    const formOrderId = document.getElementById('form-order-id');
                    if (formOrderId) formOrderId.value = '';
                    const orderForm = document.getElementById('order-form');
                    if (orderForm) orderForm.reset();
                }
                
                this.showView(targetView);
            });
        });

        document.getElementById('btn-search').addEventListener('click', () => this.loadOrders());
        document.getElementById('search-input').addEventListener('input', () => this.scheduleOrderSearch());
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadOrders();
        });
        document.getElementById('lifecycle-filter').addEventListener('change', () => this.scheduleOrderSearch(0));
        document.getElementById('status-filter').addEventListener('change', () => this.scheduleOrderSearch(0));
        document.getElementById('sort-order-filter').addEventListener('change', () => this.scheduleOrderSearch(0));

        document.getElementById('btn-sales-search').addEventListener('click', () => this.loadSales());
        document.getElementById('sales-search-input').addEventListener('input', () => this.scheduleSalesSearch());
        document.getElementById('sales-search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadSales();
        });
        document.getElementById('sales-status-filter').addEventListener('change', () => this.scheduleSalesSearch(0));
        document.getElementById('btn-save-business-name').addEventListener('click', () => this.saveBusinessName());
        document.getElementById('btn-save-theme-mode').addEventListener('click', () => this.saveThemeMode());
        document.getElementById('settings-clear-confirm').addEventListener('input', () => this.updateSettingsClearButtonState());
        document.getElementById('btn-clear-sales-orders').addEventListener('click', () => this.clearSalesAndOrdersData());
        document.getElementById('btn-refresh-settings-status').addEventListener('click', () => this.loadSettings());
        document.getElementById('btn-choose-backup-folder').addEventListener('click', () => this.chooseBackupFolder());
        document.getElementById('btn-reset-backup-folder').addEventListener('click', () => this.resetBackupFolder());
        document.getElementById('btn-backup-now').addEventListener('click', () => this.createBackupNow());
        document.getElementById('btn-refresh-backups').addEventListener('click', () => this.loadBackupSettings());
        document.getElementById('btn-export-data').addEventListener('click', () => this.exportData());
        document.getElementById('btn-import-data').addEventListener('click', () => this.importData());
        document.getElementById('backup-auto-enabled').addEventListener('change', () => this.saveBackupPreferences());
        document.getElementById('backup-max-backups').addEventListener('change', () => this.saveBackupPreferences());

        const backupTableBody = document.getElementById('backups-tbody');
        if (backupTableBody) {
            backupTableBody.addEventListener('click', (event) => this.handleBackupTableClick(event));
        }

        const backupRestoreModal = document.getElementById('backup-restore-modal');
        if (backupRestoreModal) {
            backupRestoreModal.addEventListener('click', (event) => {
                if (event.target === backupRestoreModal || event.target.hasAttribute('data-close-backup-restore-modal')) {
                    this.hideBackupRestoreModal();
                }
            });
        }

        document.getElementById('btn-confirm-restore-backup').addEventListener('click', () => this.confirmRestoreBackup());
        document.getElementById('btn-dismiss-restore-backup').addEventListener('click', () => this.hideBackupRestoreModal());
        document.getElementById('btn-dismiss-restore-backup-bottom').addEventListener('click', () => this.hideBackupRestoreModal());
        document.getElementById('btn-new-sale').addEventListener('click', () => {
            this.resetSaleForm();
            this.showView('sale-form');
        });
        document.getElementById('btn-cancel-sale-form').addEventListener('click', () => this.showView('sales'));
        document.getElementById('btn-add-sale-item').addEventListener('click', () => this.addSaleCartItem());
        document.getElementById('btn-complete-sale').addEventListener('click', () => this.completeSale());
        document.getElementById('sale-discount').addEventListener('input', () => this.renderSaleCart());
        document.getElementById('sale-cash-received').addEventListener('input', () => this.renderSaleCart());
        document.getElementById('sale-payment-method').addEventListener('change', () => this.updateSalePaymentFields());
        document.getElementById('btn-back-sales').addEventListener('click', () => this.showView('sales'));
        document.getElementById('btn-sale-ticket').addEventListener('click', () => this.generateSaleTicket());
        document.getElementById('btn-sale-whatsapp').addEventListener('click', () => this.openSaleWhatsApp());
        document.getElementById('btn-cancel-sale').addEventListener('click', () => this.cancelCurrentSale());
        document.getElementById('btn-confirm-cancel-sale').addEventListener('click', () => this.confirmCancelCurrentSale());
        document.getElementById('btn-dismiss-cancel-sale').addEventListener('click', () => this.hideSaleCancelPanel());
        document.getElementById('btn-dismiss-cancel-sale-bottom').addEventListener('click', () => this.hideSaleCancelPanel());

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

        document.getElementById('btn-add-payment').addEventListener('click', async () => {
            await this.addPayment();
        });

        document.getElementById('btn-pay-off').addEventListener('click', async () => {
            await this.payOffOrder();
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

        const saleCancelModal = document.getElementById('sale-cancel-modal');
        if (saleCancelModal) {
            saleCancelModal.addEventListener('click', (event) => {
                if (event.target === saleCancelModal || event.target.hasAttribute('data-close-sale-cancel-modal')) {
                    this.hideSaleCancelPanel();
                }
            });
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

        document.addEventListener('keydown', (event) => {
            if (!this.isSaleCancelModalOpen()) return;

            if (event.key === 'Escape') {
                this.hideSaleCancelPanel();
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

        // Eventos del Dashboard (Visión General)
        document.querySelectorAll('.btn-chart-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.btn-chart-toggle').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const days = parseInt(e.currentTarget.dataset.days) || 15;
                this.renderDashboardChart(days);
            });
        });

        document.querySelectorAll('.btn-chart-type').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.btn-chart-type').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentChartType = e.currentTarget.dataset.type || 'line';
                localStorage.setItem('currentChartType', this.currentChartType);
                const activeToggle = document.querySelector('.btn-chart-toggle.active');
                const days = activeToggle ? parseInt(activeToggle.dataset.days) : 15;
                this.renderDashboardChart(days);
            });
        });

        document.querySelectorAll('.btn-payment-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.btn-payment-view').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.currentPaymentViewType = e.currentTarget.dataset.view || 'list';
                localStorage.setItem('currentPaymentViewType', this.currentPaymentViewType);
                this.renderDashboardPayments();
            });
        });

        document.querySelectorAll('.tab-sub-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-sub-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const topType = e.currentTarget.dataset.top;
                this.renderDashboardTops(topType);
            });
        });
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
        const clockEl = document.getElementById('clock');
        if (!clockEl) return;
        
        const now = new Date();
        
        const dateOptions = { weekday: 'short', day: 'numeric', month: 'short' };
        let dateStr = now.toLocaleDateString('es-MX', dateOptions);
        // Capitalizar la primera letra del día
        dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
        
        const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
        let timeStr = now.toLocaleTimeString('es-MX', timeOptions).toUpperCase();
        timeStr = timeStr.replace(/\./g, '').trim();

        clockEl.innerHTML = `
            <span class="clock-date"><i class="fa-regular fa-calendar"></i> ${dateStr}</span>
            <span class="clock-divider"></span>
            <span class="clock-time"><i class="fa-regular fa-clock"></i> ${timeStr}</span>
        `;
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
                ? 'fa-solid fa-chevron-right'
                : 'fa-solid fa-chevron-left';
        }

        const brand = document.getElementById('sidebar-business-name');
        if (brand) {
            const businessName = this.currentAppSettings?.business_name || 'ReparaCell Cabada';
            brand.textContent = this.sidebarCollapsed ? this.getBusinessInitials(businessName) : businessName;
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

    getBusinessInitials(name) {
        return String(name || 'ReparaCell Cabada')
            .trim()
            .split(/\s+/)
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase();
    },

    showView(viewId) {
        if (viewId !== 'order-detail') {
            this.clearEvidencePolling();
        }

        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${viewId}`).classList.add('active');

        let title = 'Ordenes';
        if (viewId === 'overview') {
            title = 'Visión General';
        } else if (viewId === 'order-form') {
            title = document.getElementById('form-order-id').value ? 'Editar Orden' : 'Nueva Orden';
        } else if (viewId === 'order-detail') {
            title = 'Detalle de Orden';
        } else if (viewId === 'sales') {
            title = 'Panel de ventas';
        } else if (viewId === 'sale-form') {
            title = 'Nueva Venta';
        } else if (viewId === 'sale-detail') {
            title = 'Detalle de venta';
        } else if (viewId === 'settings') {
            title = 'Configuraciones';
        }
        document.getElementById('page-title').textContent = title;

        if (viewId === 'order-form') {
            if (!document.getElementById('form-order-id').value) {
                document.getElementById('order-form').reset();
            }
        } else {
            const formOrderId = document.getElementById('form-order-id');
            if (formOrderId) formOrderId.value = '';
        }

        if (viewId === 'sale-form') {
            this.resetSaleForm();
        }

        if (viewId === 'dashboard') {
            this.loadOrders().catch(() => {});
        } else if (viewId === 'overview') {
            this.loadDashboardStats().catch(() => {});
        } else if (viewId === 'sales') {
            this.loadSales().catch(() => {});
        } else if (viewId === 'settings') {
            this.loadSettings().catch(() => {});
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

    normalizeThemeMode(mode) {
        const normalized = String(mode || '').trim().toLowerCase();
        if (normalized === 'light' || normalized === 'dark' || normalized === 'system') {
            return normalized;
        }
        return 'system';
    },

    getStoredThemeMode() {
        try {
            return this.normalizeThemeMode(localStorage.getItem('flashfix.themeMode'));
        } catch (_error) {
            return 'system';
        }
    },

    getEffectiveThemeMode(mode) {
        const normalized = this.normalizeThemeMode(mode);
        if (normalized === 'system') {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return normalized;
    },

    setupSystemThemeListener() {
        if (this.systemThemeQuery || !window.matchMedia) return;

        this.systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => {
            if (this.normalizeThemeMode(this.currentAppSettings?.theme_mode) === 'system') {
                this.applyThemeMode('system', { saveCache: true, updateSelect: false });
            }
        };

        this.systemThemeHandler = handleChange;
        if (this.systemThemeQuery.addEventListener) {
            this.systemThemeQuery.addEventListener('change', handleChange);
        } else if (this.systemThemeQuery.addListener) {
            this.systemThemeQuery.addListener(handleChange);
        }
    },

    applyThemeMode(mode, options = {}) {
        const nextMode = this.normalizeThemeMode(mode);
        const effectiveMode = this.getEffectiveThemeMode(nextMode);
        const themeLink = document.getElementById('theme-stylesheet');
        const themeSelect = document.getElementById('settings-theme-mode');

        this.currentAppSettings = {
            ...(this.currentAppSettings || {}),
            theme_mode: nextMode
        };

        if (themeLink) {
            themeLink.disabled = effectiveMode !== 'dark';
        }

        document.documentElement.dataset.themeMode = nextMode;
        document.documentElement.style.colorScheme = effectiveMode;

        if (options.updateSelect !== false && themeSelect && themeSelect.value !== nextMode) {
            themeSelect.value = nextMode;
        }

        if (options.saveCache !== false) {
            try {
                localStorage.setItem('flashfix.themeMode', nextMode);
            } catch (_error) {}
        }

        return effectiveMode;
    },

    async loadAppSettings() {
        try {
            const settings = await window.api.settings.getAppSettings();
            this.applyBusinessName(settings?.business_name);
            this.applyThemeMode(settings?.theme_mode, { updateSelect: true, saveCache: true });
            return settings;
        } catch (e) {
            this.applyBusinessName(this.currentAppSettings?.business_name || 'ReparaCell Cabada');
            this.applyThemeMode(this.currentAppSettings?.theme_mode || this.getStoredThemeMode(), { updateSelect: true, saveCache: true });
            return this.currentAppSettings;
        }
    },

    applyBusinessName(name) {
        const nextName = String(name || 'ReparaCell Cabada').trim() || 'ReparaCell Cabada';
        this.currentAppSettings = {
            ...(this.currentAppSettings || {}),
            business_name: nextName
        };

        const brand = document.getElementById('sidebar-business-name');
        if (brand) {
            brand.textContent = this.sidebarCollapsed ? this.getBusinessInitials(nextName) : nextName;
        }

        const input = document.getElementById('settings-business-name');
        if (input && input.value !== nextName) {
            input.value = nextName;
        }

        document.title = nextName;
    },

    async loadSettings() {
        try {
            const [counts, settings] = await Promise.all([
                window.api.maintenance.getCounts(),
                window.api.settings.getAppSettings()
            ]);
            this.currentSettingsCounts = counts;
            this.currentAppSettings = {
                ...(this.currentAppSettings || {}),
                ...(settings || {})
            };
            this.applyBusinessName(this.currentAppSettings.business_name);
            this.applyThemeMode(this.currentAppSettings.theme_mode, { updateSelect: true, saveCache: true });

            const businessInput = document.getElementById('settings-business-name');
            if (businessInput && businessInput.value !== this.currentAppSettings.business_name) {
                businessInput.value = this.currentAppSettings.business_name;
            }

            const themeModeInput = document.getElementById('settings-theme-mode');
            if (themeModeInput && themeModeInput.value !== this.normalizeThemeMode(this.currentAppSettings.theme_mode)) {
                themeModeInput.value = this.normalizeThemeMode(this.currentAppSettings.theme_mode);
            }

            const orders = Number(counts.orders || 0);
            const sales = Number(counts.sales || 0);
            const meta = document.getElementById('settings-meta');
            if (meta) {
                meta.textContent = `Hay ${orders} órdenes y ${sales} ventas registradas.`;
            }
            this.renderSettingsBusinessStatus('El nombre del negocio controla el sidebar, PDFs y mensajes.', 'info');
            this.renderSettingsThemeStatus('El tema visual se guarda y se aplica a la interfaz.', 'info');
            this.renderSettingsStatus('Escribe BORRAR TODO para habilitar la limpieza.', 'info');
            this.updateSettingsClearButtonState();
            await this.loadBackupSettings().catch((e) => {
                this.renderBackupStatus('No se pudo cargar el estado de respaldos: ' + e.message, 'error');
            });
        } catch (e) {
            this.renderSettingsBusinessStatus('No se pudo cargar la configuración del negocio: ' + e.message, 'error');
            this.renderSettingsThemeStatus('No se pudo cargar la configuración del tema: ' + e.message, 'error');
            this.renderSettingsStatus('No se pudo cargar el estado de mantenimiento: ' + e.message, 'error');
            this.renderBackupStatus('No se pudo cargar la configuración de respaldos: ' + e.message, 'error');
        }
    },

    renderSettingsBusinessStatus(message, variant = 'default') {
        const status = document.getElementById('settings-business-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    renderSettingsThemeStatus(message, variant = 'default') {
        const status = document.getElementById('settings-theme-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    async saveBusinessName() {
        const input = document.getElementById('settings-business-name');
        if (!input) return;

        const nextName = String(input.value || '').trim();
        if (!nextName) {
            this.renderSettingsBusinessStatus('Escribe un nombre válido.', 'warning');
            return;
        }

        this.renderSettingsBusinessStatus('Guardando nombre del negocio...', 'info');

        try {
            const settings = await window.api.settings.update({ business_name: nextName });
            this.currentAppSettings = {
                ...(this.currentAppSettings || {}),
                ...(settings || {})
            };
            this.applyBusinessName(this.currentAppSettings.business_name);
            this.renderSettingsBusinessStatus('Nombre actualizado correctamente.', 'success');
        } catch (e) {
            this.renderSettingsBusinessStatus('No se pudo guardar el nombre: ' + e.message, 'error');
        }
    },

    async saveThemeMode() {
        const select = document.getElementById('settings-theme-mode');
        if (!select) return;

        const nextMode = this.normalizeThemeMode(select.value);
        this.renderSettingsThemeStatus('Guardando tema visual...', 'info');

        try {
            const settings = await window.api.settings.update({ theme_mode: nextMode });
            this.currentAppSettings = {
                ...(this.currentAppSettings || {}),
                ...(settings || {})
            };
            this.applyThemeMode(this.currentAppSettings.theme_mode, { updateSelect: true, saveCache: true });
            this.renderSettingsThemeStatus('Tema actualizado correctamente.', 'success');
        } catch (e) {
            this.renderSettingsThemeStatus('No se pudo guardar el tema: ' + e.message, 'error');
        }
    },

    updateSettingsClearButtonState() {
        const input = document.getElementById('settings-clear-confirm');
        const button = document.getElementById('btn-clear-sales-orders');
        if (!input || !button) return;

        const enabled = input.value.trim().toUpperCase() === 'BORRAR TODO';
        button.disabled = !enabled;
    },

    renderSettingsStatus(message, variant = 'default') {
        const status = document.getElementById('settings-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    renderBackupStatus(message, variant = 'default') {
        const status = document.getElementById('backup-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    formatBackupSize(bytes) {
        const value = Number(bytes) || 0;
        if (value < 1024) return `${value} B`;
        if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
        if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
        return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    },

    formatBackupDate(value) {
        if (!value) return '--';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '--';
        return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    },

    getBackupModeLabel(mode) {
        const normalized = String(mode || '').toLowerCase();
        if (normalized === 'automatic') return 'Automático';
        if (normalized === 'safety') return 'Seguridad';
        return 'Manual';
    },

    async loadBackupSettings() {
        try {
            const [settings, backups] = await Promise.all([
                window.api.backup.getSettings(),
                window.api.backup.listBackups()
            ]);

            this.backupSettings = settings || {};
            this.backupItems = backups || [];

            const destinationInput = document.getElementById('backup-destination');
            if (destinationInput) {
                destinationInput.value = this.backupSettings.effective_destination
                    || this.backupSettings.destination
                    || this.backupSettings.default_destination
                    || '';
            }

            const defaultNote = document.getElementById('backup-default-path-note');
            if (defaultNote) {
                defaultNote.textContent = this.backupSettings.destination
                    ? `Usando carpeta personalizada. Ruta por defecto: ${this.backupSettings.default_destination || '--'}`
                    : `Usando carpeta predeterminada: ${this.backupSettings.default_destination || '--'}`;
            }

            const maxInput = document.getElementById('backup-max-backups');
            if (maxInput) {
                maxInput.value = String(this.backupSettings.max_backups || 10);
            }

            const autoEnabled = document.getElementById('backup-auto-enabled');
            if (autoEnabled) {
                autoEnabled.checked = !!this.backupSettings.auto_enabled;
            }

            const lastAutoAt = document.getElementById('backup-last-auto-at');
            if (lastAutoAt) {
                lastAutoAt.value = this.formatBackupDate(this.backupSettings.last_auto_backup_at);
            }

            this.renderBackupsTable(this.backupItems);

            if (this.backupItems.length === 0) {
                this.renderBackupStatus('Aún no hay respaldos guardados.', 'info');
            } else {
                this.renderBackupStatus(`Hay ${this.backupItems.length} respaldos disponibles.`, 'info');
            }
        } catch (e) {
            this.renderBackupStatus('No se pudo cargar la configuración de respaldos: ' + e.message, 'error');
        }
    },

    renderBackupsTable(backups = []) {
        const tbody = document.getElementById('backups-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!backups || backups.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="5" class="payments-empty">No hay backups registrados.</td>';
            tbody.appendChild(row);
            return;
        }

        backups.forEach((backup) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatBackupDate(backup.created_at)}</td>
                <td>
                    <strong>${backup.folder_name || backup.id || '--'}</strong>
                </td>
                <td>${backup.size_label || this.formatBackupSize(backup.size_bytes)}</td>
                <td><span class="badge">${this.getBackupModeLabel(backup.mode)}</span></td>
                <td>
                    <div class="backup-row-actions">
                        <button type="button" class="btn btn-sm btn-secondary" data-backup-action="restore"
                            data-backup-id="${backup.id}" data-backup-name="${backup.folder_name || backup.id}">
                            <i class="fa-solid fa-rotate-left"></i> Restaurar
                        </button>
                        <button type="button" class="btn btn-sm btn-danger" data-backup-action="delete"
                            data-backup-id="${backup.id}" data-backup-name="${backup.folder_name || backup.id}">
                            <i class="fa-solid fa-trash"></i> Eliminar
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    async saveBackupPreferences() {
        const maxInput = document.getElementById('backup-max-backups');
        const autoEnabled = document.getElementById('backup-auto-enabled');
        if (!maxInput || !autoEnabled) return;

        const maxBackups = Number.parseInt(maxInput.value, 10);
        if (!Number.isFinite(maxBackups) || maxBackups <= 0) {
            this.renderBackupStatus('El máximo de backups debe ser un número mayor a cero.', 'warning');
            return;
        }

        try {
            this.renderBackupStatus('Guardando configuración de respaldos...', 'info');
            this.backupSettings = await window.api.backup.updateSettings({
                max_backups: maxBackups,
                auto_enabled: autoEnabled.checked
            });
            await this.loadBackupSettings();
            this.renderBackupStatus('Configuración de respaldos guardada correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo guardar la configuración de respaldos: ' + e.message, 'error');
        }
    },

    async chooseBackupFolder() {
        try {
            const destination = await window.api.backup.chooseDestination();
            if (!destination) return;

            this.renderBackupStatus('Guardando carpeta de respaldo...', 'info');
            this.backupSettings = await window.api.backup.updateSettings({
                destination
            });
            await this.loadBackupSettings();
            this.renderBackupStatus('Carpeta de respaldo actualizada correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo guardar la carpeta de respaldo: ' + e.message, 'error');
        }
    },

    async resetBackupFolder() {
        try {
            this.renderBackupStatus('Restableciendo carpeta predeterminada...', 'info');
            this.backupSettings = await window.api.backup.updateSettings({
                destination: ''
            });
            await this.loadBackupSettings();
            this.renderBackupStatus('Se restauró la carpeta predeterminada.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo restablecer la carpeta predeterminada: ' + e.message, 'error');
        }
    },

    async createBackupNow() {
        if (this.backupOperationInProgress) return;
        this.backupOperationInProgress = true;

        try {
            this.renderBackupStatus('Creando backup completo... espera un momento.', 'warning');
            await window.api.backup.createBackup();
            await this.loadBackupSettings();
            this.renderBackupStatus('Backup creado correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo crear el backup: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    async exportData() {
        if (this.backupOperationInProgress) return;
        this.backupOperationInProgress = true;
        this.renderPortabilityStatus('Preparando exportación... selecciona dónde guardar el archivo.', 'warning');

        try {
            const res = await window.api.backup.exportData();
            if (!res || res.canceled) {
                this.renderPortabilityStatus('Exportación cancelada.', 'info');
                return;
            }

            this.renderPortabilityStatus(`✅ Datos exportados correctamente en: ${res.filePath} (${res.size_label})`, 'success');
        } catch (e) {
            this.renderPortabilityStatus('❌ Error al exportar datos: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    async importData() {
        if (this.backupOperationInProgress) return;
        this.backupOperationInProgress = true;
        this.renderPortabilityStatus('Esperando confirmación de importación...', 'warning');

        try {
            const res = await window.api.backup.importData();
            if (!res || res.canceled) {
                this.renderPortabilityStatus('Importación cancelada.', 'info');
                return;
            }

            if (res.success) {
                this.renderPortabilityStatus(`✅ Datos importados con éxito. Se creó un respaldo de seguridad: ${res.safety_backup_id}. Por favor, reinicia la aplicación para cargar los nuevos datos.`, 'success');
                alert('Los datos se han importado correctamente.\nLa aplicación se reiniciará automáticamente para aplicar los cambios.');
                window.location.reload();
            }
        } catch (e) {
            this.renderPortabilityStatus('❌ Error al importar datos: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    renderPortabilityStatus(message, variant = 'default') {
        const status = document.getElementById('portability-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    handleBackupTableClick(event) {
        const button = event.target.closest('button[data-backup-action]');
        if (!button) return;

        const action = button.dataset.backupAction;
        const backupId = button.dataset.backupId;
        const backupName = button.dataset.backupName || backupId;

        if (!backupId) return;

        if (action === 'restore') {
            this.showBackupRestoreModal(backupId, backupName);
            return;
        }

        if (action === 'delete') {
            this.deleteBackup(backupId, backupName);
        }
    },

    showBackupRestoreModal(backupId, backupName) {
        this.pendingBackupRestoreId = backupId;
        const name = document.getElementById('backup-restore-name');
        const details = document.getElementById('backup-restore-details');
        const modal = document.getElementById('backup-restore-modal');

        if (name) {
            name.textContent = backupName || backupId;
        }
        if (details) {
            details.textContent = 'La app se recargará automáticamente al terminar la restauración.';
        }
        if (modal) {
            modal.hidden = false;
        }
    },

    hideBackupRestoreModal() {
        this.pendingBackupRestoreId = null;
        const modal = document.getElementById('backup-restore-modal');
        if (modal) {
            modal.hidden = true;
        }
    },

    async confirmRestoreBackup() {
        if (!this.pendingBackupRestoreId || this.backupOperationInProgress) {
            return;
        }

        const backupId = this.pendingBackupRestoreId;
        this.hideBackupRestoreModal();
        this.backupOperationInProgress = true;

        try {
            this.renderBackupStatus('Restaurando respaldo... la interfaz se recargará al terminar.', 'warning');
            await window.api.backup.restoreBackup(backupId);
            this.renderBackupStatus('Respaldo restaurado correctamente. Recargando aplicación...', 'success');
            window.location.reload();
        } catch (e) {
            this.renderBackupStatus('No se pudo restaurar el respaldo: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    async deleteBackup(backupId, backupName) {
        const confirmed = confirm(`¿Eliminar el respaldo "${backupName || backupId}"? Esta acción no se puede deshacer.`);
        if (!confirmed) return;

        try {
            this.renderBackupStatus('Eliminando respaldo...', 'warning');
            await window.api.backup.deleteBackup(backupId);
            await this.loadBackupSettings();
            this.renderBackupStatus('Respaldo eliminado correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo eliminar el respaldo: ' + e.message, 'error');
        }
    },

    async clearSalesAndOrdersData() {
        const input = document.getElementById('settings-clear-confirm');
        const value = input?.value?.trim().toUpperCase();
        if (value !== 'BORRAR TODO') {
            this.renderSettingsStatus('Escribe BORRAR TODO para habilitar la limpieza.', 'warning');
            return;
        }

        this.renderSettingsStatus('Limpiando datos... espera un momento.', 'warning');

        try {
            const counts = await window.api.maintenance.clearOrdersAndSales();
            this.currentSettingsCounts = counts;
            if (input) input.value = '';
            const meta = document.getElementById('settings-meta');
            if (meta) {
                meta.textContent = `Hay ${Number(counts.orders || 0)} órdenes y ${Number(counts.sales || 0)} ventas registradas.`;
            }
            this.updateSettingsClearButtonState();
            await this.loadOrders().catch(() => {});
            await this.loadSales().catch(() => {});
            this.renderSettingsStatus('Limpieza completa. Ventas y órdenes eliminadas.', 'success');
        } catch (e) {
            this.renderSettingsStatus('No se pudo completar la limpieza: ' + e.message, 'error');
        }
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

    formatMoney(value) {
        const amount = Number(value) || 0;
        return amount.toLocaleString('es-MX', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    },

    formatCompactMoney(value) {
        const amount = Number(value) || 0;
        if (amount >= 1000) {
            const formatted = (Math.floor(amount / 100) / 10).toFixed(1);
            return (formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted) + 'k';
        }
        return amount.toLocaleString('es-MX', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    },

    getDashboardDate(order) {
        return order?.delivered_at || order?.received_at || order?.created_at || null;
    },

    getSaleSubtotal() {
        return this.saleCart.reduce((sum, item) => sum + item.line_total, 0);
    },

    getSaleDiscount() {
        const discount = parseFloat(document.getElementById('sale-discount')?.value) || 0;
        return Math.max(discount, 0);
    },

    getSaleTotal() {
        return Math.max(this.getSaleSubtotal() - this.getSaleDiscount(), 0);
    },

    resetSaleForm() {
        this.currentSale = null;
        this.saleCart = [];
        document.getElementById('sale-item-description').value = '';
        document.getElementById('sale-item-quantity').value = '1';
        document.getElementById('sale-item-price').value = '0';
        document.getElementById('sale-customer-name').value = '';
        document.getElementById('sale-customer-phone').value = '';
        document.getElementById('sale-note').value = '';
        document.getElementById('sale-payment-method').value = 'Efectivo';
        document.getElementById('sale-cash-received').value = '0';
        document.getElementById('sale-discount').value = '0';
        this.updateSalePaymentFields();
        this.renderSaleCart();
    },

    updateSalePaymentFields() {
        const method = document.getElementById('sale-payment-method').value;
        const cashGroup = document.getElementById('sale-cash-received-group');
        const changeRow = document.getElementById('sale-change-row');
        const isCash = method === 'Efectivo';

        if (cashGroup) cashGroup.hidden = !isCash;
        if (changeRow) changeRow.hidden = !isCash;
        this.renderSaleCart();
    },

    addSaleCartItem() {
        const descriptionInput = document.getElementById('sale-item-description');
        const quantityInput = document.getElementById('sale-item-quantity');
        const priceInput = document.getElementById('sale-item-price');
        const description = descriptionInput.value.trim();
        const quantity = parseFloat(quantityInput.value);
        const unitPrice = parseFloat(priceInput.value);

        if (!description) {
            alert('Captura la descripción del producto o servicio.');
            return;
        }
        if (!Number.isFinite(quantity) || quantity <= 0) {
            alert('Captura una cantidad válida.');
            return;
        }
        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
            alert('Captura un precio unitario válido.');
            return;
        }

        this.saleCart.push({
            description,
            quantity,
            unit_price: unitPrice,
            line_total: quantity * unitPrice
        });

        descriptionInput.value = '';
        quantityInput.value = '1';
        priceInput.value = '0';
        descriptionInput.focus();
        this.renderSaleCart();
    },

    removeSaleCartItem(index) {
        this.saleCart.splice(index, 1);
        this.renderSaleCart();
    },

    renderSaleCart() {
        const list = document.getElementById('sale-cart-list');
        const subtotal = this.getSaleSubtotal();
        const discount = this.getSaleDiscount();
        const total = this.getSaleTotal();
        const cashReceived = parseFloat(document.getElementById('sale-cash-received')?.value) || 0;
        const change = Math.max(cashReceived - total, 0);

        document.getElementById('sale-subtotal').textContent = this.formatMoney(subtotal);
        document.getElementById('sale-discount-display').textContent = this.formatMoney(discount);
        document.getElementById('sale-total').textContent = this.formatMoney(total);
        document.getElementById('sale-change').textContent = this.formatMoney(change);

        if (!list) return;
        list.innerHTML = '';

        if (!this.saleCart.length) {
            const empty = document.createElement('p');
            empty.className = 'payments-empty';
            empty.textContent = 'Agrega conceptos para iniciar la venta.';
            list.appendChild(empty);
            return;
        }

        this.saleCart.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'sale-cart-row';
            row.innerHTML = `
                <div>
                    <strong>${item.description}</strong>
                    <span>${item.quantity} x $${this.formatMoney(item.unit_price)}</span>
                </div>
                <strong>$${this.formatMoney(item.line_total)}</strong>
                <button type="button" class="btn btn-sm btn-danger" aria-label="Eliminar concepto"><i class="fa-solid fa-trash"></i></button>
            `;
            row.querySelector('button').addEventListener('click', () => this.removeSaleCartItem(index));
            list.appendChild(row);
        });
    },

    async loadSales() {
        const search = document.getElementById('sales-search-input')?.value || '';
        const status = document.getElementById('sales-status-filter')?.value || '';
        const sales = await window.api.sales.list({ search, status });
        const tbody = document.getElementById('sales-tbody');
        if (!tbody) return;

        const fragment = document.createDocumentFragment();
        tbody.innerHTML = '';

        if (!sales.length) {
            const tr = document.createElement('tr');
            tr.innerHTML = '<td colspan="7">No hay ventas registradas.</td>';
            tbody.appendChild(tr);
            return;
        }

        sales.forEach(sale => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${sale.folio}</strong></td>
                <td>${this.formatDateTimeShort(sale.created_at)}</td>
                <td>${sale.customer_name || 'Público general'}</td>
                <td>$${this.formatMoney(sale.total)}</td>
                <td>${sale.payment_method}</td>
                <td><span class="badge ${sale.status === 'Cancelada' ? 'status-cancelado' : 'status-entregado'}">${sale.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" data-sale-id="${sale.id}"><i class="fa-solid fa-eye"></i></button>
                </td>
            `;
            tr.querySelector('button').addEventListener('click', () => this.loadSaleDetail(sale.id));
            fragment.appendChild(tr);
        });

        tbody.appendChild(fragment);
    },

    async completeSale() {
        if (!this.saleCart.length) {
            alert('Agrega al menos un concepto a la venta.');
            return;
        }

        const subtotal = this.getSaleSubtotal();
        const discount = this.getSaleDiscount();
        const total = this.getSaleTotal();
        const paymentMethod = document.getElementById('sale-payment-method').value;
        const cashReceived = parseFloat(document.getElementById('sale-cash-received').value);

        if (discount > subtotal) {
            alert('El descuento no puede ser mayor al subtotal.');
            return;
        }
        if (paymentMethod === 'Efectivo' && (!Number.isFinite(cashReceived) || cashReceived < total)) {
            alert('El monto recibido debe cubrir el total de la venta.');
            return;
        }

        try {
            const sale = await window.api.sales.create({
                customer_name: document.getElementById('sale-customer-name').value,
                customer_phone: document.getElementById('sale-customer-phone').value,
                note: document.getElementById('sale-note').value,
                payment_method: paymentMethod,
                cash_received: paymentMethod === 'Efectivo' ? cashReceived : null,
                discount,
                items: this.saleCart
            });
            this.saleCart = [];
            await this.loadSaleDetail(sale.id);
        } catch (e) {
            alert('No se pudo finalizar la venta: ' + e.message);
        }
    },

    async loadSaleDetail(id) {
        this.currentSale = await window.api.sales.get(id);
        if (!this.currentSale) {
            alert('No se encontró la venta.');
            return;
        }

        this.renderSaleDetail();
        this.showView('sale-detail');
    },

    renderSaleDetail() {
        const sale = this.currentSale;
        if (!sale) return;

        document.getElementById('sale-detail-folio').textContent = `Venta ${sale.folio}`;
        const statusEl = document.getElementById('sale-detail-status');
        statusEl.textContent = sale.status;
        statusEl.className = `badge ${sale.status === 'Cancelada' ? 'status-cancelado' : 'status-entregado'}`;
        document.getElementById('sale-detail-date').textContent = this.formatDateTimeShort(sale.created_at);
        document.getElementById('sale-detail-customer').textContent = sale.customer_name || 'Público general';
        document.getElementById('sale-detail-phone').textContent = sale.customer_phone || '--';
        document.getElementById('sale-detail-payment').textContent = sale.payment_method;
        document.getElementById('sale-detail-note').textContent = sale.note || '--';
        document.getElementById('sale-detail-subtotal').textContent = this.formatMoney(sale.subtotal);
        document.getElementById('sale-detail-discount').textContent = this.formatMoney(sale.discount);
        document.getElementById('sale-detail-total').textContent = this.formatMoney(sale.total);
        document.getElementById('sale-detail-received').textContent = sale.cash_received == null ? '--' : this.formatMoney(sale.cash_received);
        document.getElementById('sale-detail-change').textContent = sale.change_amount == null ? '--' : this.formatMoney(sale.change_amount);

        const cancelLine = document.getElementById('sale-cancel-reason-line');
        cancelLine.hidden = sale.status !== 'Cancelada';
        document.getElementById('sale-detail-cancel-reason').textContent = sale.cancellation_reason || '--';
        document.getElementById('btn-cancel-sale').disabled = sale.status === 'Cancelada';
        document.getElementById('btn-sale-whatsapp').disabled = !String(sale.customer_phone || '').trim();
        if (sale.status === 'Cancelada') {
            this.hideSaleCancelPanel();
        }

        const tbody = document.getElementById('sale-detail-items');
        tbody.innerHTML = '';
        sale.items.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>$${this.formatMoney(item.unit_price)}</td>
                <td>$${this.formatMoney(item.line_total)}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    async generateSaleTicket() {
        if (!this.currentSale) return;
        try {
            await window.api.sales.generateTicket(this.currentSale);
        } catch (e) {
            alert('No se pudo generar el ticket: ' + e.message);
        }
    },

    async openSaleWhatsApp() {
        if (!this.currentSale) return;
        try {
            await window.api.sales.openWhatsApp(this.currentSale);
        } catch (e) {
            alert('No se pudo abrir WhatsApp: ' + e.message);
        }
    },

    async cancelCurrentSale() {
        if (!this.currentSale) return;
        if (this.currentSale.status === 'Cancelada') return;
        this.showSaleCancelPanel();
    },

    isSaleCancelModalOpen() {
        const modal = document.getElementById('sale-cancel-modal');
        return Boolean(modal && !modal.hidden);
    },

    showSaleCancelPanel() {
        const panel = document.getElementById('sale-cancel-modal');
        const input = document.getElementById('sale-cancel-reason-input');
        if (!panel || !input) return;

        panel.hidden = false;
        requestAnimationFrame(() => {
            input.focus();
            input.select();
        });
    },

    hideSaleCancelPanel() {
        const panel = document.getElementById('sale-cancel-modal');
        const input = document.getElementById('sale-cancel-reason-input');
        if (!panel || !input) return;

        panel.hidden = true;
        input.value = '';
        input.blur();
    },

    async confirmCancelCurrentSale() {
        if (!this.currentSale) return;
        const input = document.getElementById('sale-cancel-reason-input');
        const reason = input?.value?.trim();
        if (!reason) {
            alert('La cancelación requiere motivo.');
            return;
        }

        try {
            this.currentSale = await window.api.sales.cancel(this.currentSale.id, reason);
            this.renderSaleDetail();
            this.hideSaleCancelPanel();
        } catch (e) {
            alert('No se pudo cancelar la venta: ' + e.message);
        }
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

    scheduleOrderSearch(delay = 250) {
        clearTimeout(this.orderSearchTimer);
        this.orderSearchTimer = setTimeout(() => {
            this.loadOrders().catch(() => {});
        }, delay);
    },

    scheduleSalesSearch(delay = 250) {
        clearTimeout(this.salesSearchTimer);
        this.salesSearchTimer = setTimeout(() => {
            this.loadSales().catch(() => {});
        }, delay);
    },

    async loadOrders() {
        const search = document.getElementById('search-input').value;
        const lifecycle = document.getElementById('lifecycle-filter')?.value || 'active';
        const status = document.getElementById('status-filter').value;
        const sortOrder = document.getElementById('sort-order-filter')?.value || 'DESC';

        const filters = {};
        if (search) filters.search = search;
        if (lifecycle) filters.lifecycle = lifecycle;
        if (status) filters.status = status;
        filters.sortBy = 'created_at';
        filters.sortOrder = sortOrder;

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
            internal_notes: document.getElementById('f-internal_notes').value,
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
            this.currentPayments = await window.api.orders.listPayments(id);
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
            document.getElementById('d-internal-notes').textContent = String(order.internal_notes || '').trim() || 'Sin notas internas';
            document.getElementById('d-total').textContent = this.formatMoney(order.total_cost);
            document.getElementById('d-advance').textContent = this.formatMoney(order.advance_payment);
            document.getElementById('d-balance').textContent = this.formatMoney(order.remaining_balance);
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
            this.renderPayments();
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
        document.getElementById('f-internal_notes').value = order.internal_notes || '';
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

    getCurrentBalance() {
        return Math.max(Number(this.currentOrder?.remaining_balance) || 0, 0);
    },

    renderPayments() {
        const statusNote = document.getElementById('payment-status-note');
        const payOffButton = document.getElementById('btn-pay-off');
        const amountInput = document.getElementById('payment-amount');
        const paymentsList = document.getElementById('payments-list');
        const balance = this.getCurrentBalance();

        if (statusNote) {
            statusNote.textContent = balance > 0
                ? `Saldo pendiente: $${this.formatMoney(balance)}`
                : 'Orden pagada';
            statusNote.className = balance > 0 ? 'payment-status-note' : 'payment-status-note is-paid';
        }

        if (payOffButton) {
            payOffButton.disabled = balance <= 0;
        }

        if (amountInput) {
            amountInput.max = balance > 0 ? String(balance) : '';
            amountInput.disabled = balance <= 0;
        }

        if (!paymentsList) return;
        paymentsList.innerHTML = '';

        if (!this.currentPayments.length) {
            const empty = document.createElement('p');
            empty.className = 'payments-empty';
            empty.textContent = 'Aún no hay abonos registrados.';
            paymentsList.appendChild(empty);
            return;
        }

        this.currentPayments.forEach(payment => {
            const row = document.createElement('div');
            row.className = 'payment-row';
            this.renderPaymentRow(row, payment);
            paymentsList.appendChild(row);
        });
    },

    renderPaymentRow(row, payment) {
        row.className = 'payment-row';
        row.innerHTML = '';

        const meta = document.createElement('div');
        const amount = document.createElement('strong');
        const note = document.createElement('span');
        const date = document.createElement('small');
        const actions = document.createElement('div');
        const editButton = document.createElement('button');

        actions.className = 'payment-row-actions';
        editButton.type = 'button';
        editButton.className = 'btn btn-sm btn-secondary';
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i> Editar';
        editButton.addEventListener('click', () => this.renderPaymentEditor(row, payment));

        amount.textContent = `$${this.formatMoney(payment.amount)}`;
        note.textContent = payment.note || 'Abono';
        date.textContent = this.formatDateTimeShort(payment.created_at);

        meta.appendChild(note);
        meta.appendChild(date);
        actions.appendChild(amount);
        actions.appendChild(editButton);
        row.appendChild(meta);
        row.appendChild(actions);
    },

    renderPaymentEditor(row, payment) {
        row.className = 'payment-row payment-row-editing';
        row.innerHTML = '';

        const balance = this.getCurrentBalance();
        const maxAmount = balance + (Number(payment.amount) || 0);

        const amountGroup = document.createElement('div');
        const noteGroup = document.createElement('div');
        const actions = document.createElement('div');
        const amountLabel = document.createElement('label');
        const noteLabel = document.createElement('label');
        const amountInput = document.createElement('input');
        const noteInput = document.createElement('input');
        const saveButton = document.createElement('button');
        const cancelButton = document.createElement('button');

        amountGroup.className = 'payment-edit-field';
        noteGroup.className = 'payment-edit-field';
        actions.className = 'payment-edit-actions';

        amountLabel.textContent = 'Monto';
        amountInput.type = 'number';
        amountInput.step = '0.01';
        amountInput.min = '0.01';
        amountInput.max = String(maxAmount);
        amountInput.value = Number(payment.amount || 0).toFixed(2);

        noteLabel.textContent = 'Nota';
        noteInput.type = 'text';
        noteInput.value = payment.note || '';

        saveButton.type = 'button';
        saveButton.className = 'btn btn-sm btn-primary';
        saveButton.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar';
        saveButton.addEventListener('click', () => this.savePaymentEdit(payment.id, row));

        cancelButton.type = 'button';
        cancelButton.className = 'btn btn-sm btn-secondary';
        cancelButton.textContent = 'Cancelar';
        cancelButton.addEventListener('click', () => this.renderPaymentRow(row, payment));

        amountGroup.appendChild(amountLabel);
        amountGroup.appendChild(amountInput);
        noteGroup.appendChild(noteLabel);
        noteGroup.appendChild(noteInput);
        actions.appendChild(saveButton);
        actions.appendChild(cancelButton);

        row.appendChild(amountGroup);
        row.appendChild(noteGroup);
        row.appendChild(actions);
        amountInput.focus();
        amountInput.select();
    },

    async savePaymentEdit(paymentId, row) {
        if (!this.currentOrder) return;

        const amountInput = row.querySelector('input[type="number"]');
        const noteInput = row.querySelector('input[type="text"]');
        const amount = parseFloat(amountInput.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert('Ingresa un monto de abono válido.');
            return;
        }

        try {
            await window.api.orders.updatePayment(this.currentOrder.id, paymentId, {
                amount,
                note: noteInput.value
            });
            await this.refreshCurrentOrderPayments();
        } catch (e) {
            alert('No se pudo editar el abono: ' + e.message);
        }
    },

    async refreshCurrentOrderPayments() {
        if (!this.currentOrder) return;

        this.currentOrder = await window.api.orders.get(this.currentOrder.id);
        this.currentPayments = await window.api.orders.listPayments(this.currentOrder.id);

        document.getElementById('d-total').textContent = this.formatMoney(this.currentOrder.total_cost);
        document.getElementById('d-advance').textContent = this.formatMoney(this.currentOrder.advance_payment);
        document.getElementById('d-balance').textContent = this.formatMoney(this.currentOrder.remaining_balance);
        this.renderPayments();
        await this.loadOrders().catch(() => {});
    },

    async addPayment() {
        if (!this.currentOrder) return;

        const amountInput = document.getElementById('payment-amount');
        const noteInput = document.getElementById('payment-note');
        const amount = parseFloat(amountInput.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert('Ingresa un monto de abono válido.');
            return;
        }

        try {
            await window.api.orders.addPayment(this.currentOrder.id, {
                amount,
                note: noteInput.value
            });
            amountInput.value = '';
            noteInput.value = '';
            await this.refreshCurrentOrderPayments();
        } catch (e) {
            alert('No se pudo registrar el abono: ' + e.message);
        }
    },

    async payOffOrder() {
        if (!this.currentOrder) return;

        const balance = this.getCurrentBalance();
        if (balance <= 0) return;
        if (!confirm(`¿Registrar pago final por $${this.formatMoney(balance)}?`)) return;

        try {
            await window.api.orders.payOff(this.currentOrder.id);
            document.getElementById('payment-amount').value = '';
            document.getElementById('payment-note').value = '';
            await this.refreshCurrentOrderPayments();
        } catch (e) {
            alert('No se pudo liquidar la orden: ' + e.message);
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
    },

    // ==========================================
    // METODOS DEL DASHBOARD (VISIÓN GENERAL)
    // ==========================================
    dashboardStatsData: null,

    async loadDashboardStats() {
        try {
            document.getElementById('overview-chart-container').innerHTML = '<div class="chart-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Cargando estadísticas...</div>';
            
            const stats = await window.api.stats.getDashboardStats();
            this.dashboardStatsData = stats;

            // KPIs principales
            document.getElementById('val-kpi-caja').textContent = `$${this.formatMoney(stats.kpis.caja_total)}`;
            document.getElementById('sub-kpi-caja').textContent = `Ventas: $${this.formatCompactMoney(stats.kpis.ventas_directas)} | Abonos: $${this.formatCompactMoney(stats.kpis.abonos_ordenes)}`;
            
            document.getElementById('val-kpi-saldo').textContent = `$${this.formatMoney(stats.kpis.saldo_pendiente)}`;
            document.getElementById('val-kpi-trabajos').textContent = stats.kpis.trabajos_activos;
            
            document.getElementById('val-kpi-garantias').textContent = stats.kpis.garantias_vigentes;
            document.getElementById('sub-kpi-garantias').textContent = `Vencidas: ${stats.kpis.garantias_vencidas} | Pendientes: ${stats.kpis.garantias_pendientes}`;

            // Desgloses y Distribuciones
            this.renderDashboardPayments();
            this.renderDashboardStatus();

            // Gráfico histórico diario (por defecto 15 días, según preferencia de usuario)
            const activeToggle = document.querySelector('.btn-chart-toggle.active');
            const days = activeToggle ? parseInt(activeToggle.dataset.days) : 15;
            this.renderDashboardChart(days);

            // Garantías próximas a vencer
            this.renderDashboardWarranties();

            // Próximos por entregar
            this.renderDashboardReadyToDeliver();

            // Tops de marcas, modelos y tipos
            const activeTopTab = document.querySelector('.tab-sub-btn.active');
            const topType = activeTopTab ? activeTopTab.dataset.top : 'marcas';
            this.renderDashboardTops(topType);

        } catch (error) {
            console.error('Error al cargar estadísticas del dashboard:', error);
            document.getElementById('overview-chart-container').innerHTML = `
                <div class="chart-loading text-danger">
                    <i class="fa-solid fa-circle-exclamation"></i> 
                    Error al cargar las estadísticas: ${error.message}
                </div>
            `;
        }
    },

    renderDashboardPayments() {
        const listContainer = document.getElementById('payment-methods-list');
        if (!listContainer) return;

        const salesByMethod = this.dashboardStatsData?.ventas_por_metodo || [];
        const totalSales = salesByMethod.reduce((sum, item) => sum + item.total, 0);

        if (salesByMethod.length === 0) {
            listContainer.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-wallet"></i> Sin ventas en el sistema</div>';
            return;
        }

        const viewType = this.currentPaymentViewType || 'list';

        const methodIcons = {
            'Efectivo': 'fa-solid fa-money-bill-1-wave',
            'Transferencia': 'fa-solid fa-building-columns',
            'Tarjeta': 'fa-solid fa-credit-card',
            'Mixto': 'fa-solid fa-money-bill-transfer'
        };

        if (viewType === 'pie') {
            const methodColorsHex = {
                'Efectivo': 'var(--success)',
                'Transferencia': 'var(--primary-color)',
                'Tarjeta': 'var(--info)',
                'Mixto': 'var(--warning)'
            };

            const radius = 36;
            const circumference = 2 * Math.PI * radius; // 226.195
            let accumulatedPercentage = 0;
            let circlesHtml = '';
            let legendHtml = '';

            salesByMethod.forEach(item => {
                const pct = totalSales > 0 ? (item.total / totalSales) * 100 : 0;
                if (pct === 0) return;

                const strokeLength = (pct / 100) * circumference;
                const strokeOffset = - (accumulatedPercentage / 100) * circumference;
                const color = methodColorsHex[item.method] || 'var(--primary-color)';
                const icon = methodIcons[item.method] || 'fa-solid fa-wallet';

                circlesHtml += `
                    <circle 
                        cx="80" 
                        cy="80" 
                        r="${radius}" 
                        fill="transparent" 
                        stroke="${color}" 
                        stroke-width="72" 
                        stroke-dasharray="${strokeLength} ${circumference}" 
                        stroke-dashoffset="${strokeOffset}" 
                        transform="rotate(-90 80 80)"
                        class="pie-segment"
                        data-method="${item.method}"
                        title="${item.method}: $${this.formatMoney(item.total)} (${pct.toFixed(1)}%)"
                    />
                `;

                legendHtml += `
                    <div class="pie-legend-item" 
                         style="cursor: pointer;"
                         onmouseenter="app.highlightPieSegment('${item.method}', true)" 
                         onmouseleave="app.highlightPieSegment('${item.method}', false)">
                        <span class="pie-legend-color" style="background-color: ${color}"></span>
                        <div class="pie-legend-info">
                            <span class="pie-legend-name"><i class="${icon}"></i> ${item.method}</span>
                            <span class="pie-legend-value">$${this.formatMoney(item.total)} (${pct.toFixed(1)}%)</span>
                        </div>
                    </div>
                `;

                accumulatedPercentage += pct;
            });

            listContainer.innerHTML = `
                <div class="pie-chart-container">
                    <div class="pie-chart-svg-wrapper">
                        <svg viewBox="0 0 160 160" width="100%" height="100%">
                            ${circlesHtml}
                        </svg>
                    </div>
                    <div class="pie-chart-legend">
                        ${legendHtml}
                    </div>
                </div>
            `;
        } else {
            let html = '';
            const methodColors = {
                'Efectivo': 'bar-success',
                'Transferencia': 'bar-income',
                'Tarjeta': 'bar-accent',
                'Mixto': 'bar-pending'
            };

            salesByMethod.forEach(item => {
                const pct = totalSales > 0 ? (item.total / totalSales) * 100 : 0;
                const icon = methodIcons[item.method] || 'fa-solid fa-wallet';
                const colorClass = methodColors[item.method] || 'bar-income';

                html += `
                    <div class="distribution-item">
                        <div class="distribution-item-info">
                            <span class="distribution-item-name"><i class="${icon}"></i> ${item.method}</span>
                            <span class="distribution-item-value">$${this.formatMoney(item.total)} (${pct.toFixed(1)}%)</span>
                        </div>
                        <div class="distribution-bar-track">
                            <div class="distribution-bar-fill ${colorClass}" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
            });

            listContainer.innerHTML = html;
        }
    },

    highlightPieSegment(method, highlight) {
        const segments = document.querySelectorAll('#payment-methods-list .pie-segment');
        segments.forEach(seg => {
            if (seg.getAttribute('data-method') === method) {
                if (highlight) {
                    seg.classList.add('is-highlighted');
                } else {
                    seg.classList.remove('is-highlighted');
                }
            }
        });
    },

    renderDashboardStatus() {
        const listContainer = document.getElementById('status-distribution-list');
        if (!listContainer) return;

        const statusCounts = this.dashboardStatsData?.trabajos_por_estado || [];
        const totalJobs = statusCounts.reduce((sum, item) => sum + item.count, 0);

        if (statusCounts.length === 0) {
            listContainer.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-list-check"></i> Sin trabajos activos en taller</div>';
            return;
        }

        let html = '';
        const statusColors = {
            'Recibido': 'bar-income',
            'En revisión': 'bar-pending',
            'En reparación': 'bar-active',
            'Listo para entregar': 'bar-success',
            'Entregado': 'bar-success',
            'En garantía': 'bar-accent',
            'Cancelado': 'bar-accent'
        };

        statusCounts.forEach(item => {
            const pct = totalJobs > 0 ? (item.count / totalJobs) * 100 : 0;
            const colorClass = statusColors[item.status] || 'bar-income';

            html += `
                <div class="distribution-item">
                    <div class="distribution-item-info">
                        <span class="distribution-item-name">${item.status}</span>
                        <span class="distribution-item-value">${item.count} (${pct.toFixed(1)}%)</span>
                    </div>
                    <div class="distribution-bar-track">
                        <div class="distribution-bar-fill ${colorClass}" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        });

        listContainer.innerHTML = html;
    },

    renderDashboardWarranties() {
        const tbody = document.getElementById('expiring-warranties-tbody');
        if (!tbody) return;

        const list = this.dashboardStatsData?.proximas_garantias || [];
        if (list.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="dashboard-empty-msg">
                            <i class="fa-solid fa-shield-halved"></i>
                            Sin garantías vigentes en este momento
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        list.forEach(order => {
            const daysLeft = order.days_left;
            
            // Determinar color del badge según los días restantes
            let badgeColor = 'warranty-vigente'; // Seguro (> 7 días)
            if (daysLeft <= 3) {
                badgeColor = 'warranty-vencida'; // Crítico (rojo)
            } else if (daysLeft <= 7) {
                badgeColor = 'warranty-pendiente'; // Advertencia (amarillo)
            }
            
            html += `
                <tr>
                    <td><span class="folio-badge">${order.folio}</span></td>
                    <td class="customer-cell-name">${order.customer_name || 'Sin nombre'}</td>
                    <td class="device-name">${order.device_brand} ${order.device_model}</td>
                    <td>${new Date(order.warranty_until).toLocaleDateString()}</td>
                    <td><span class="badge ${badgeColor}">${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}</span></td>
                    <td>
                        <button class="btn btn-sm btn-secondary btn-table-action" onclick="app.viewOrderDetailFromDashboard(${order.id})">
                            <i class="fa-solid fa-eye"></i> Ver
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    },

    renderDashboardReadyToDeliver() {
        const tbody = document.getElementById('ready-to-deliver-tbody');
        if (!tbody) return;

        const list = this.dashboardStatsData?.proximos_entregas || [];
        if (list.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="dashboard-empty-msg">
                            <i class="fa-solid fa-box-open"></i>
                            No hay equipos listos para entregar en este momento
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        list.forEach(order => {
            const daysWaiting = order.days_waiting;
            let waitBadge = 'badge-info';
            if (daysWaiting >= 7)  waitBadge = 'badge-error';
            else if (daysWaiting >= 3) waitBadge = 'badge-warning';

            const hasBalance = order.remaining_balance > 0;
            const balanceHtml = hasBalance
                ? `<span class="text-warning"><strong>$${this.formatMoney(order.remaining_balance)}</strong></span>`
                : `<span class="text-success"><i class="fa-solid fa-check"></i> Liquidado</span>`;

            html += `
                <tr>
                    <td><strong>${order.folio}</strong></td>
                    <td>${order.customer_name || 'Sin nombre'}</td>
                    <td>${order.customer_phone || '—'}</td>
                    <td>${order.device_brand} ${order.device_model}</td>
                    <td><span class="badge ${waitBadge}">${daysWaiting === 0 ? 'Hoy' : daysWaiting === 1 ? '1 día' : `${daysWaiting} días`}</span></td>
                    <td>${balanceHtml}</td>
                    <td>
                        <button class="btn btn-sm btn-secondary btn-table-action" onclick="app.viewOrderDetailFromDashboard(${order.id})">
                            <i class="fa-solid fa-eye"></i> Ver
                        </button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    },

    viewOrderDetailFromDashboard(orderId) {
        this.loadOrderDetail(orderId).catch(() => {
            alert('No se pudo abrir el detalle de la orden.');
        });
    },

    renderDashboardTops(type = 'marcas') {
        const container = document.getElementById('tops-list-content');
        if (!container) return;

        let list = [];
        if (type === 'marcas') {
            list = this.dashboardStatsData?.tops?.marcas || [];
        } else if (type === 'modelos') {
            list = this.dashboardStatsData?.tops?.modelos || [];
        } else if (type === 'tipos') {
            list = this.dashboardStatsData?.tops?.tipos || [];
        }

        if (list.length === 0) {
            container.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-fire"></i> Sin datos registrados</div>';
            return;
        }

        let html = '';
        list.forEach((item, index) => {
            const rank = index + 1;
            const iconHtml = this.getDashboardItemIcon(item.name, type);
            html += `
                <div class="top-item">
                    <div class="top-item-left">
                        <span class="top-rank rank-${rank}">${rank}</span>
                        ${iconHtml}
                        <span class="top-name" title="${item.name}">${item.name}</span>
                    </div>
                    <span class="top-count-badge">${item.count} ${item.count === 1 ? 'trabajo' : 'trabajos'}</span>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    getDashboardItemIcon(name, type) {
        const cleanName = (name || '').trim();
        const lower = cleanName.toLowerCase();
        
        if (type === 'tipos') {
            const iconMap = {
                'celular': 'fa-solid fa-mobile-screen-button',
                'telefono': 'fa-solid fa-mobile-screen-button',
                'tablet': 'fa-solid fa-tablet-screen-button',
                'ipad': 'fa-solid fa-tablet-screen-button',
                'laptop': 'fa-solid fa-laptop',
                'computadora': 'fa-solid fa-laptop',
                'pc': 'fa-solid fa-desktop',
                'reloj': 'fa-solid fa-stopwatch',
                'smartwatch': 'fa-solid fa-stopwatch',
                'consola': 'fa-solid fa-gamepad',
                'nintendo': 'fa-solid fa-gamepad',
                'playstation': 'fa-solid fa-gamepad',
                'xbox': 'fa-solid fa-gamepad'
            };
            
            let matchedIcon = 'fa-solid fa-screwdriver-wrench';
            for (const key in iconMap) {
                if (lower.includes(key)) {
                    matchedIcon = iconMap[key];
                    break;
                }
            }
            return `<span class="top-item-icon-wrapper type-icon"><i class="${matchedIcon}"></i></span>`;
        }
        
        // Brand logo matching
        if (lower.includes('apple') || lower.includes('iphone') || lower.includes('ipad')) {
            return `<span class="top-item-icon-wrapper brand-apple"><i class="fa-brands fa-apple"></i></span>`;
        }
        
        if (lower.includes('samsung')) {
            return `
                <span class="top-item-icon-wrapper brand-samsung-svg">
                    <svg viewBox="0 0 24 24">
                        <ellipse cx="12" cy="12" rx="11" ry="6.2" fill="#0A52D5" transform="rotate(-10 12 12)"/>
                        <text x="12" y="14" fill="#ffffff" font-size="3" font-family="Impact, Arial Black, sans-serif" font-weight="900" text-anchor="middle" letter-spacing="0.2">SAMSUNG</text>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('motorola')) {
            return `
                <span class="top-item-icon-wrapper brand-motorola-svg">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="11" fill="#0096cc"/>
                        <path d="M6,16.5 C6,16.5 7.5,10 9,9 C10,8.3 11,10 12,12 C13,10 14,8.3 15,9 C16.5,10 18,16.5 18,16.5 C18,16.5 16.2,16.5 15.5,14.5 C15,13 13.5,11.5 12,14.2 C10.5,11.5 9,13 8.5,14.5 C7.8,16.5 6,16.5 6,16.5 Z" fill="#ffffff"/>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('xiaomi')) {
            return `
                <span class="top-item-icon-wrapper brand-xiaomi-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#ff6900"/>
                        <path d="M 6 8 L 8 8 L 8 16 L 6 16 Z M 9 8 L 14 8 C 15 8 16 9 16 10 L 16 16 L 14 16 L 14 10 L 11 10 L 11 16 L 9 16 Z M 17 8 L 19 8 L 19 16 L 17 16 Z" fill="#ffffff"/>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('huawei')) {
            return `
                <span class="top-item-icon-wrapper brand-huawei-svg">
                    <svg viewBox="0 0 24 24">
                        <g fill="#e60012">
                            <path d="M12,2 C12.5,6 11.5,10 12,12 C12.5,10 11.5,6 12,2 Z"/>
                            <path d="M12,12 C10,10 7,6 5,8 C7,9 9,11 12,12 Z"/>
                            <path d="M12,12 C14,10 17,6 19,8 C17,9 15,11 12,12 Z"/>
                            <path d="M12,12 C9.5,11 6,9 5,12 C7,12.5 9.5,12 12,12 Z"/>
                            <path d="M12,12 C14.5,11 18,9 19,12 C17,12.5 14.5,12 12,12 Z"/>
                        </g>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('honor')) {
            return `
                <span class="top-item-icon-wrapper brand-honor-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#000000"/>
                        <text x="12" y="14.5" fill="#ffffff" font-size="4.2" font-family="'Century Gothic', Arial, sans-serif" font-weight="bold" text-anchor="middle" letter-spacing="0.3">HONOR</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('oppo')) {
            return `
                <span class="top-item-icon-wrapper brand-oppo-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#008f53"/>
                        <text x="12" y="15" fill="#ffffff" font-size="5.5" font-family="'Century Gothic', Arial, sans-serif" font-weight="bold" text-anchor="middle" letter-spacing="-0.5">oppo</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('lg')) {
            return `
                <span class="top-item-icon-wrapper brand-lg-svg">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="11" fill="#a50034"/>
                        <circle cx="10" cy="10" r="1.5" fill="#ffffff"/>
                        <path d="M 12 7 L 12 13 L 15 13" stroke="#ffffff" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                        <path d="M 17 12 A 5 5 0 1 1 12 7 L 12 8.5 A 3.5 3.5 0 1 0 15.5 12" fill="#ffffff"/>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('sony')) {
            return `
                <span class="top-item-icon-wrapper brand-sony-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#111111"/>
                        <text x="12" y="15.2" fill="#ffffff" font-size="5" font-family="'Times New Roman', Georgia, serif" font-weight="bold" text-anchor="middle" letter-spacing="0.5">SONY</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('zte')) {
            return `
                <span class="top-item-icon-wrapper brand-zte-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#005ea6"/>
                        <text x="12" y="15.5" fill="#ffffff" font-size="5.8" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle" letter-spacing="0.2">ZTE</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('realme')) {
            return `
                <span class="top-item-icon-wrapper brand-realme-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#ffc915"/>
                        <text x="12" y="15.5" fill="#000000" font-size="5.2" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle">realme</text>
                    </svg>
                </span>
            `;
        }

        const initial = cleanName.charAt(0).toUpperCase() || '?';
        const colorIndex = Math.abs(cleanName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % 5;
        const gradients = [
            'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            'linear-gradient(135deg, #10b981, #047857)',
            'linear-gradient(135deg, #f59e0b, #b45309)',
            'linear-gradient(135deg, #ec4899, #be185d)',
            'linear-gradient(135deg, #8b5cf6, #6d28d9)'
        ];
        const gradient = gradients[colorIndex];
        return `<span class="top-item-icon-wrapper brand-generic" style="background: ${gradient}">${initial}</span>`;
    },

    renderDashboardChart(days = 15) {
        const container = document.getElementById('overview-chart-container');
        if (!container || !this.dashboardStatsData) return;

        const allSeries = this.dashboardStatsData.series_diarias || [];
        const data = allSeries.slice(-days);

        if (data.length === 0) {
            container.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-chart-column"></i> Sin datos en el rango de fechas</div>';
            return;
        }

        const chartType = this.currentChartType || 'line';

        const width = 750;
        const height = 280;
        const padding = { top: 25, right: 45, bottom: 35, left: 55 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const maxIncome = Math.max(...data.map(d => d.total_income), 100);
        const maxJobs = Math.max(...data.map(d => Math.max(d.created_jobs, d.delivered_jobs)), 5);

        // Redondear máximos para escalas legibles
        const roundedMaxIncome = Math.ceil(maxIncome / 100) * 100;
        const roundedMaxJobs = Math.ceil(maxJobs / 5) * 5;

        // Generar SVG
        let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" width="100%" height="100%">`;
        
        // Definir gradientes
        svg += `
            <defs>
                <linearGradient id="income-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.22" />
                    <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.00" />
                </linearGradient>
            </defs>
        `;

        // 1. Dibujar líneas de cuadrícula horizontales (4 divisiones)
        const gridDivisions = 4;
        for (let i = 0; i <= gridDivisions; i++) {
            const y = padding.top + (i / gridDivisions) * chartHeight;
            svg += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" class="chart-grid-line" />`;
            
            // Etiquetas Y izquierda (Ingresos)
            const incomeVal = roundedMaxIncome * (1 - i / gridDivisions);
            svg += `<text x="${padding.left - 10}" y="${y + 4}" text-anchor="end" class="chart-axis-text">$${Math.round(incomeVal)}</text>`;
            
            // Etiquetas Y derecha (Trabajos)
            const jobsVal = roundedMaxJobs * (1 - i / gridDivisions);
            svg += `<text x="${width - padding.right + 10}" y="${y + 4}" text-anchor="start" class="chart-axis-text">${Math.round(jobsVal)}</text>`;
        }

        // Calcular puntos
        const n = data.length;
        const points = data.map((d, i) => {
            const x = chartType === 'bar'
                ? padding.left + (i + 0.5) * (chartWidth / n)
                : (n > 1 ? padding.left + (i / (n - 1)) * chartWidth : padding.left + chartWidth / 2);
            const yIncome = padding.top + (1 - d.total_income / roundedMaxIncome) * chartHeight;
            const yCreated = padding.top + (1 - d.created_jobs / roundedMaxJobs) * chartHeight;
            const yDelivered = padding.top + (1 - d.delivered_jobs / roundedMaxJobs) * chartHeight;
            return { x, yIncome, yCreated, yDelivered, raw: d };
        });

        if (chartType === 'bar') {
            // Dibujar barras agrupadas
            const segmentWidth = chartWidth / n;
            const groupWidth = segmentWidth * 0.72;
            const barWidth = groupWidth / 3;

            points.forEach((p, i) => {
                const d = p.raw;
                const hIncome = Math.max(0, chartHeight * (d.total_income / roundedMaxIncome));
                const hCreated = Math.max(0, chartHeight * (d.created_jobs / roundedMaxJobs));
                const hDelivered = Math.max(0, chartHeight * (d.delivered_jobs / roundedMaxJobs));

                const xIncome = p.x - groupWidth / 2;
                const xCreated = xIncome + barWidth;
                const xDelivered = xCreated + barWidth;

                const yIncomeBar = padding.top + chartHeight - hIncome;
                const yCreatedBar = padding.top + chartHeight - hCreated;
                const yDeliveredBar = padding.top + chartHeight - hDelivered;

                // Barra 1: Ingresos
                if (hIncome > 0) {
                    svg += `<rect x="${xIncome}" y="${yIncomeBar}" width="${barWidth - 1.5}" height="${hIncome}" fill="var(--primary-color)" rx="1.5" class="chart-bar bar-income" style="transition: all 0.3s ease;" />`;
                }
                // Barra 2: Ingresados
                if (hCreated > 0) {
                    svg += `<rect x="${xCreated}" y="${yCreatedBar}" width="${barWidth - 1.5}" height="${hCreated}" fill="var(--warning)" rx="1.5" class="chart-bar bar-created" style="transition: all 0.3s ease;" />`;
                }
                // Barra 3: Entregados
                if (hDelivered > 0) {
                    svg += `<rect x="${xDelivered}" y="${yDeliveredBar}" width="${barWidth - 1.5}" height="${hDelivered}" fill="var(--success)" rx="1.5" class="chart-bar bar-delivered" style="transition: all 0.3s ease;" />`;
                }
            });
        } else {
            // 2. Dibujar área de Ingresos con gradiente
            let areaPath = `M ${points[0].x} ${height - padding.bottom}`;
            points.forEach(p => {
                areaPath += ` L ${p.x} ${p.yIncome}`;
            });
            areaPath += ` L ${points[n-1].x} ${height - padding.bottom} Z`;
            svg += `<path d="${areaPath}" fill="url(#income-gradient)" />`;

            // 3. Dibujar líneas de los gráficos
            let pathIncome = `M ${points[0].x} ${points[0].yIncome}`;
            let pathCreated = `M ${points[0].x} ${points[0].yCreated}`;
            let pathDelivered = `M ${points[0].x} ${points[0].yDelivered}`;
            
            for (let i = 1; i < n; i++) {
                pathIncome += ` L ${points[i].x} ${points[i].yIncome}`;
                pathCreated += ` L ${points[i].x} ${points[i].yCreated}`;
                pathDelivered += ` L ${points[i].x} ${points[i].yDelivered}`;
            }

            svg += `<path d="${pathIncome}" class="chart-line line-income" />`;
            svg += `<path d="${pathCreated}" class="chart-line line-created" />`;
            svg += `<path d="${pathDelivered}" class="chart-line line-delivered" />`;

            // 5. Dibujar los puntos del gráfico
            points.forEach((p, i) => {
                svg += `<circle cx="${p.x}" cy="${p.yIncome}" r="3.5" class="chart-point point-income" data-idx="${i}" />`;
                svg += `<circle cx="${p.x}" cy="${p.yCreated}" r="3" class="chart-point point-created" data-idx="${i}" />`;
                svg += `<circle cx="${p.x}" cy="${p.yDelivered}" r="3" class="chart-point point-delivered" data-idx="${i}" />`;
            });
        }

        // 4. Dibujar etiquetas del eje X (Fechas)
        const labelInterval = days === 30 ? 2 : 1;
        points.forEach((p, i) => {
            if (i % labelInterval === 0) {
                svg += `<text x="${p.x}" y="${height - padding.bottom + 18}" text-anchor="middle" class="chart-axis-text">${p.raw.formatted_date}</text>`;
                svg += `<line x1="${p.x}" y1="${height - padding.bottom}" x2="${p.x}" y2="${height - padding.bottom + 4}" class="chart-axis-line" />`;
            }
        });

        // Eje X basal
        svg += `<line x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${height - padding.bottom}" class="chart-axis-line" />`;

        // 6. Elementos interactivos del Tooltip
        svg += `<line id="chart-guide-line" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3 3" style="display:none;" />`;
        svg += `<circle id="chart-focus-income" r="6" class="chart-point point-income" style="display:none; pointer-events:none;" />`;
        svg += `<circle id="chart-focus-created" r="5" class="chart-point point-created" style="display:none; pointer-events:none;" />`;
        svg += `<circle id="chart-focus-delivered" r="5" class="chart-point point-delivered" style="display:none; pointer-events:none;" />`;
        
        // Caja de Tooltip flotante
        svg += `
            <g id="chart-tooltip" style="display:none; pointer-events:none; z-index: 100;">
                <rect class="chart-tooltip-frame" width="160" height="84" />
                <text class="chart-tooltip-text chart-tooltip-title" x="12" y="20">Fecha</text>
                <text class="chart-tooltip-text" x="12" y="40">
                    <tspan fill="var(--text-muted)">Ingresos: </tspan>
                    <tspan id="tooltip-val-income" class="chart-tooltip-value" fill="var(--primary-color)">$0.00</tspan>
                </text>
                <text class="chart-tooltip-text" x="12" y="56">
                    <tspan fill="var(--text-muted)">Ingresados: </tspan>
                    <tspan id="tooltip-val-created" fill="var(--warning)" font-weight="600">0</tspan>
                </text>
                <text class="chart-tooltip-text" x="12" y="72">
                    <tspan fill="var(--text-muted)">Entregados: </tspan>
                    <tspan id="tooltip-val-delivered" fill="var(--success)" font-weight="600">0</tspan>
                </text>
            </g>
        `;

        // 7. Zonas de hover vertical
        if (chartType === 'bar') {
            const sliceWidth = chartWidth / n;
            data.forEach((d, i) => {
                const xStart = padding.left + i * sliceWidth;
                const w = sliceWidth;
                svg += `
                    <rect 
                        x="${xStart}" 
                        y="${padding.top}" 
                        width="${w}" 
                        height="${chartHeight}" 
                        fill="transparent" 
                        style="cursor:crosshair;" 
                        onmouseenter="app.showChartTooltip(${i}, ${JSON.stringify(points[i]).replace(/"/g, '&quot;')})"
                        onmousemove="app.moveChartTooltip(${i})"
                        onmouseleave="app.hideChartTooltip()"
                    />
                `;
            });
        } else {
            const sliceWidth = chartWidth / (n - 1);
            data.forEach((d, i) => {
                let xStart;
                if (i === 0) {
                    xStart = padding.left;
                } else {
                    xStart = points[i].x - sliceWidth / 2;
                }
                
                let xEnd;
                if (i === n - 1) {
                    xEnd = width - padding.right;
                } else {
                    xEnd = points[i].x + sliceWidth / 2;
                }
                
                const w = xEnd - xStart;
                
                svg += `
                    <rect 
                        x="${xStart}" 
                        y="${padding.top}" 
                        width="${w}" 
                        height="${chartHeight}" 
                        fill="transparent" 
                        style="cursor:crosshair;" 
                        onmouseenter="app.showChartTooltip(${i}, ${JSON.stringify(points[i]).replace(/"/g, '&quot;')})"
                        onmousemove="app.moveChartTooltip(${i})"
                        onmouseleave="app.hideChartTooltip()"
                    />
                `;
            });
        }

        svg += '</svg>';
        container.innerHTML = svg;
    },

    showChartTooltip(idx, p) {
        const guideLine = document.getElementById('chart-guide-line');
        const tooltip = document.getElementById('chart-tooltip');
        
        const focusIncome = document.getElementById('chart-focus-income');
        const focusCreated = document.getElementById('chart-focus-created');
        const focusDelivered = document.getElementById('chart-focus-delivered');

        if (!guideLine || !tooltip) return;

        guideLine.setAttribute('x1', p.x);
        guideLine.setAttribute('x2', p.x);
        guideLine.style.display = 'block';

        if (focusIncome) {
            focusIncome.setAttribute('cx', p.x);
            focusIncome.setAttribute('cy', p.yIncome);
            focusIncome.style.display = 'block';
        }
        if (focusCreated) {
            focusCreated.setAttribute('cx', p.x);
            focusCreated.setAttribute('cy', p.yCreated);
            focusCreated.style.display = 'block';
        }
        if (focusDelivered) {
            focusDelivered.setAttribute('cx', p.x);
            focusDelivered.setAttribute('cy', p.yDelivered);
            focusDelivered.style.display = 'block';
        }

        const dateFormatted = new Date(p.raw.date + 'T00:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
        tooltip.querySelector('.chart-tooltip-title').textContent = dateFormatted;
        document.getElementById('tooltip-val-income').textContent = `$${this.formatMoney(p.raw.total_income)}`;
        document.getElementById('tooltip-val-created').textContent = p.raw.created_jobs;
        document.getElementById('tooltip-val-delivered').textContent = p.raw.delivered_jobs;

        let tooltipX = p.x + 15;
        if (tooltipX + 160 > 750) {
            tooltipX = p.x - 175;
        }
        
        let tooltipY = Math.min(p.yIncome, p.yCreated, p.yDelivered) - 35;
        tooltipY = Math.max(10, Math.min(tooltipY, 280 - 84 - 10));

        tooltip.setAttribute('transform', `translate(${tooltipX}, ${tooltipY})`);
        tooltip.style.display = 'block';
    },

    moveChartTooltip(idx) {
        // Fijado por pasos sobre los puntos de fecha.
    },

    hideChartTooltip() {
        const guideLine = document.getElementById('chart-guide-line');
        const tooltip = document.getElementById('chart-tooltip');
        
        const focusIncome = document.getElementById('chart-focus-income');
        const focusCreated = document.getElementById('chart-focus-created');
        const focusDelivered = document.getElementById('chart-focus-delivered');

        if (guideLine) guideLine.style.display = 'none';
        if (tooltip) tooltip.style.display = 'none';
        
        if (focusIncome) focusIncome.style.display = 'none';
        if (focusCreated) focusCreated.style.display = 'none';
        if (focusDelivered) focusDelivered.style.display = 'none';
    }
};

window.app = App;
document.addEventListener('DOMContentLoaded', () => App.init());
