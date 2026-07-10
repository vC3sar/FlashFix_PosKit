// ─── Load HTTP API adapter first (creates window.api) ──────────────────────
import './api.js';

import { formatMethods } from './formatters.js';
import { chartMethods } from './charts.js';
import { orderMethods } from './orders.js';
import { saleMethods } from './sales.js';
import { dashboardMethods } from './dashboard.js';
import { settingsMethods } from './settings.js';
import { reportsMethods } from './reports.js';
import { inventoryMethods } from './inventory.js';

// Minimal stubs for Electron-only modules so shared code doesn't break
const backupMethods = {
    loadBackupSettings() { return Promise.resolve(); },
    createBackupNow() { window.api?.backup?.create(); },
    chooseBackupFolder() {},
    resetBackupFolder() {},
    renderBackupStatus() {},
    exportData() { window.api?.data?.export(); },
    importData() { window.api?.data?.import(); },
    handleBackupTableClick() {},
    hideBackupRestoreModal() {},
    confirmRestoreBackup() {},
    saveBackupPreferences() {},
    renderBackupList() {},
    scheduleBackupListRefresh() {},
    clearBackupListRefresh() {}
};

const evidenceMethods = {
    startEvidenceCapture() { return Promise.resolve(); },
    closeEvidenceCapture() { return Promise.resolve(); },
    refreshEvidenceInfo() { return Promise.resolve(); },
    openEvidenceFolder() {},
    renderEvidenceSection() {},
    renderEvidenceViewer() {},
    openEvidenceViewer() {},
    closeEvidenceViewer() {},
    showNextEvidencePhoto() {},
    showPreviousEvidencePhoto() {},
    isEvidenceViewerOpen() { return false; },
    setupDevPanel() {},
    renderDevPanel() {},
    copyCurrentCaptureUrl() {},
    openCurrentCaptureUrl() {},
    clearEvidencePolling() {},
    lastEvidenceInfo: null
};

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
        business_name: 'FlashFix',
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
    dashboardStatsData: null,

    // Merge modular sections onto the App object
    ...formatMethods,
    ...chartMethods,
    ...backupMethods,
    ...evidenceMethods,
    ...orderMethods,
    ...saleMethods,
    ...dashboardMethods,
    ...settingsMethods,
    ...reportsMethods,
    ...inventoryMethods,

    async init() {
        this.isDev = false;
        this.applyThemeMode(this.getStoredThemeMode());

        // Load modular HTML views
        await this.loadViews();

        this.currentChartType = localStorage.getItem('currentChartType') || 'line';
        this.currentPaymentViewType = localStorage.getItem('currentPaymentViewType') || 'list';

        this.bindEvents();

        document.querySelectorAll('.btn-chart-type').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === this.currentChartType);
        });
        document.querySelectorAll('.btn-payment-view').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === this.currentPaymentViewType);
        });

        this.setupSidebarCollapse();
        this.setupSystemThemeListener();
        this.loadAppSettings().catch(() => {});
        this.initReports();
        this.setupSalesAutocomplete();
        this.initInventory();
        this.updateClock();
        setInterval(() => this.updateClock(), 60000);
        this.showView('overview');
    },

    async loadViews() {
        const views = [
            'overview',
            'dashboard',
            'sales',
            'inventory',
            'reports',
            'settings',
            'order-form',
            'order-detail',
            'product-form',
            'product-detail',
            'sale-form',
            'sale-detail'
        ];
        const container = document.getElementById('views-container');
        if (!container) return;

        for (const view of views) {
            try {
                const response = await fetch(`views/${view}.html`);
                if (!response.ok) {
                    console.error(`Error al cargar vista ${view}: ${response.statusText}`);
                    continue;
                }
                const html = await response.text();
                container.insertAdjacentHTML('beforeend', html);
            } catch (err) {
                console.error(`Error al fetch de vista ${view}:`, err);
            }
        }
    },

    bindEvents() {
        document.querySelectorAll('.nav-item').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();

                if (e.currentTarget.id === 'btn-toggle-otros') {
                    const dropdown = document.getElementById('nav-dropdown-otros');
                    if (dropdown) dropdown.classList.toggle('is-open');
                    return;
                }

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

        document.getElementById('btn-search')?.addEventListener('click', () => this.loadOrders());
        document.getElementById('search-input')?.addEventListener('input', () => this.scheduleOrderSearch());
        document.getElementById('search-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadOrders();
        });
        document.getElementById('lifecycle-filter')?.addEventListener('change', () => this.scheduleOrderSearch(0));
        document.getElementById('status-filter')?.addEventListener('change', () => this.scheduleOrderSearch(0));
        document.getElementById('sort-order-filter')?.addEventListener('change', () => this.scheduleOrderSearch(0));

        document.getElementById('btn-sales-search')?.addEventListener('click', () => this.loadSales());
        document.getElementById('sales-search-input')?.addEventListener('input', () => this.scheduleSalesSearch());
        document.getElementById('sales-search-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadSales();
        });
        document.getElementById('sales-status-filter')?.addEventListener('change', () => this.scheduleSalesSearch(0));
        document.getElementById('btn-save-business-name')?.addEventListener('click', () => this.saveBusinessName());
        document.getElementById('btn-save-theme-mode')?.addEventListener('click', () => this.saveThemeMode());

        const autostartCheckbox = document.getElementById('settings-inventory-server-autostart');
        if (autostartCheckbox) {
            autostartCheckbox.addEventListener('change', () => this.saveInventoryServerSettings());
        }
        const appServerAutostartCheckbox = document.getElementById('settings-app-server-autostart');
        if (appServerAutostartCheckbox) {
            appServerAutostartCheckbox.addEventListener('change', () => this.saveAppServerSettings());
        }

        document.getElementById('settings-clear-confirm')?.addEventListener('input', () => this.updateSettingsClearButtonState());
        document.getElementById('btn-clear-sales-orders')?.addEventListener('click', () => this.clearSalesAndOrdersData());
        document.getElementById('btn-refresh-settings-status')?.addEventListener('click', () => this.loadSettings());
        document.getElementById('btn-choose-backup-folder')?.addEventListener('click', () => this.chooseBackupFolder());
        document.getElementById('btn-reset-backup-folder')?.addEventListener('click', () => this.resetBackupFolder());
        document.getElementById('btn-backup-now')?.addEventListener('click', () => this.createBackupNow());
        document.getElementById('btn-refresh-backups')?.addEventListener('click', () => this.loadBackupSettings());
        document.getElementById('btn-export-data')?.addEventListener('click', () => this.exportData());
        document.getElementById('btn-import-data')?.addEventListener('click', () => this.importData());
        document.getElementById('backup-auto-enabled')?.addEventListener('change', () => this.saveBackupPreferences());
        document.getElementById('backup-max-backups')?.addEventListener('change', () => this.saveBackupPreferences());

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

        document.getElementById('btn-confirm-restore-backup')?.addEventListener('click', () => this.confirmRestoreBackup());
        document.getElementById('btn-dismiss-restore-backup')?.addEventListener('click', () => this.hideBackupRestoreModal());
        document.getElementById('btn-dismiss-restore-backup-bottom')?.addEventListener('click', () => this.hideBackupRestoreModal());

        document.getElementById('btn-new-sale')?.addEventListener('click', () => {
            this.resetSaleForm();
            this.showView('sale-form');
        });
        document.getElementById('btn-cancel-sale-form')?.addEventListener('click', () => this.showView('sales'));
        document.getElementById('btn-add-sale-item')?.addEventListener('click', () => this.addSaleCartItem());
        document.getElementById('btn-complete-sale')?.addEventListener('click', () => this.completeSale());
        document.getElementById('sale-discount')?.addEventListener('input', () => this.renderSaleCart());
        document.getElementById('sale-cash-received')?.addEventListener('input', () => this.renderSaleCart());
        document.getElementById('sale-payment-method')?.addEventListener('change', () => this.updateSalePaymentFields());
        document.getElementById('btn-back-sales')?.addEventListener('click', () => this.showView('sales'));
        document.getElementById('btn-sale-ticket')?.addEventListener('click', () => this.generateSaleTicket());
        document.getElementById('btn-sale-whatsapp')?.addEventListener('click', () => this.openSaleWhatsApp());
        document.getElementById('btn-cancel-sale')?.addEventListener('click', () => this.cancelCurrentSale());
        document.getElementById('btn-confirm-cancel-sale')?.addEventListener('click', () => this.confirmCancelCurrentSale());
        document.getElementById('btn-dismiss-cancel-sale')?.addEventListener('click', () => this.hideSaleCancelPanel());
        document.getElementById('btn-dismiss-cancel-sale-bottom')?.addEventListener('click', () => this.hideSaleCancelPanel());

        document.getElementById('btn-edit-sale-note')?.addEventListener('click', () => this.showSaleNoteEditBox());
        document.getElementById('btn-cancel-sale-note-edit')?.addEventListener('click', () => this.hideSaleNoteEditBox());
        document.getElementById('btn-save-sale-note')?.addEventListener('click', () => this.saveSaleNoteUpdate());

        document.getElementById('btn-generate-report')?.addEventListener('click', () => this.loadReport());
        document.getElementById('btn-export-report-pdf')?.addEventListener('click', () => this.exportReportPdf());
        document.querySelectorAll('.btn-report-shortcut').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setQuickDateRange(e.currentTarget.dataset.range);
            });
        });

        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => this.toggleSidebarCollapse());
        }

        document.getElementById('order-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveOrder();
        });

        // Order detail buttons
        document.getElementById('btn-d-pdf')?.addEventListener('click', async () => {
            if (this.currentOrder) {
                window.api.pdf.generate(this.currentOrder);
            }
        });
        document.getElementById('btn-d-wa-received')?.addEventListener('click', () => {
            if (this.currentOrder) window.api.whatsapp.open(this.currentOrder, 'received');
        });
        document.getElementById('btn-d-wa-ready')?.addEventListener('click', () => {
            if (this.currentOrder) window.api.whatsapp.open(this.currentOrder, 'ready');
        });
        document.getElementById('btn-d-edit')?.addEventListener('click', () => {
            if (this.currentOrder) this.editOrder(this.currentOrder);
        });

        document.getElementById('btn-archive-order')?.addEventListener('click', async () => {
            if (this.currentOrder) await this.archiveCurrentOrder();
        });
        document.getElementById('btn-trash-order')?.addEventListener('click', async () => {
            if (this.currentOrder) await this.trashCurrentOrder();
        });
        document.getElementById('btn-restore-order')?.addEventListener('click', async () => {
            if (this.currentOrder) await this.restoreCurrentOrder();
        });
        document.getElementById('btn-d-update-status')?.addEventListener('click', async () => {
            if (this.currentOrder) {
                const newStatus = document.getElementById('d-status-select').value;
                await window.api.orders.update(this.currentOrder.id, { status: newStatus });
                await this.loadOrderDetail(this.currentOrder.id);
            }
        });
        document.getElementById('btn-d-save-dates')?.addEventListener('click', async () => {
            if (this.currentOrder) await this.saveOrderDates();
        });
        document.getElementById('btn-refresh-warranty')?.addEventListener('click', async () => {
            if (this.currentOrder) await this.refreshWarranty();
        });
        document.getElementById('btn-add-payment')?.addEventListener('click', async () => {
            await this.addPayment();
        });
        document.getElementById('btn-pay-off')?.addEventListener('click', async () => {
            await this.payOffOrder();
        });
        document.getElementById('btn-d-deliver')?.addEventListener('click', async () => {
            if (this.currentOrder) {
                if (confirm('¿Seguro que deseas marcar este equipo como ENTREGADO? Se iniciará la garantía.')) {
                    await window.api.orders.deliver(this.currentOrder.id);
                    await this.loadOrderDetail(this.currentOrder.id);
                }
            }
        });

        // Evidence (stubs for web)
        document.getElementById('btn-start-capture')?.addEventListener('click', () => this.startEvidenceCapture());
        document.getElementById('btn-close-capture')?.addEventListener('click', () => this.closeEvidenceCapture());
        document.getElementById('btn-open-evidence-folder')?.addEventListener('click', () => this.openEvidenceFolder());
        document.getElementById('btn-refresh-evidence')?.addEventListener('click', () => this.refreshEvidenceInfo());

        const evidenceViewer = document.getElementById('evidence-viewer');
        const evidenceViewerStage = document.getElementById('evidence-viewer-stage');
        if (evidenceViewer) {
            evidenceViewer.addEventListener('click', (event) => {
                if (event.target === evidenceViewer || event.target.hasAttribute('data-close-evidence-viewer')) {
                    this.closeEvidenceViewer();
                }
            });
        }
        document.getElementById('btn-evidence-viewer-close')?.addEventListener('click', () => this.closeEvidenceViewer());
        document.getElementById('btn-evidence-viewer-prev')?.addEventListener('click', () => this.showPreviousEvidencePhoto());
        document.getElementById('btn-evidence-viewer-next')?.addEventListener('click', () => this.showNextEvidencePhoto());

        const saleCancelModal = document.getElementById('sale-cancel-modal');
        if (saleCancelModal) {
            saleCancelModal.addEventListener('click', (event) => {
                if (event.target === saleCancelModal || event.target.hasAttribute('data-close-sale-cancel-modal')) {
                    this.hideSaleCancelPanel();
                }
            });
        }

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.closeEvidenceViewer();
                this.hideSaleCancelPanel();
            }
        });

        // Chart events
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
        document.querySelectorAll('#view-dashboard .tab-sub-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('#view-dashboard .tab-sub-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.renderDashboardTops(e.currentTarget.dataset.top);
            });
        });

        // Inventory events
        document.getElementById('inventory-search-input')?.addEventListener('input', () => this.scheduleInventorySearch());
        document.getElementById('inventory-search-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadInventory();
        });
        document.getElementById('inventory-category-filter')?.addEventListener('change', () => this.scheduleInventorySearch(0));
        document.getElementById('inventory-stock-filter')?.addEventListener('change', () => this.scheduleInventorySearch(0));
        document.getElementById('btn-inventory-search')?.addEventListener('click', () => this.loadInventory());
        document.getElementById('btn-new-product')?.addEventListener('click', () => this.newProduct());
        document.getElementById('product-form')?.addEventListener('submit', (e) => this.saveProduct(e));
        document.getElementById('btn-cancel-product-form')?.addEventListener('click', () => this.showView('inventory'));
        document.getElementById('btn-back-inventory')?.addEventListener('click', () => this.showView('inventory'));
        document.getElementById('btn-detail-add-sale')?.addEventListener('click', () => {
            if (this.currentProduct) this.addProductToSale(this.currentProduct.id);
        });
        document.getElementById('btn-edit-product')?.addEventListener('click', () => {
            if (this.currentProduct) this.editProduct(this.currentProduct);
        });
        document.getElementById('btn-delete-product')?.addEventListener('click', () => this.deleteCurrentProduct());
        document.getElementById('btn-print-product-qr')?.addEventListener('click', () => this.printProductQr());
        document.getElementById('btn-save-stock-adjustment')?.addEventListener('click', () => this.applyStockAdjustment());

        // App HTTP Server buttons (web — show info only)
        document.getElementById('btn-start-app-server')?.addEventListener('click', () => this.startAppServer());
        document.getElementById('btn-stop-app-server')?.addEventListener('click', () => this.stopAppServer());

        // Product QR modal close
        document.getElementById('btn-close-product-qr-modal')?.addEventListener('click', () => this.closeProductWebQrModal());
        document.getElementById('btn-close-product-qr-modal-x')?.addEventListener('click', () => this.closeProductWebQrModal());
        document.getElementById('btn-close-product-qr-modal-backdrop')?.addEventListener('click', () => this.closeProductWebQrModal());
    },

    // ─── Real-time updates from WebSocket ──────────────────────────────────
    onServerUpdate(event, data) {
        if (event === 'orders:created' || event === 'orders:updated') {
            if (this.currentOrder && data && data.id === this.currentOrder.id) {
                this.currentOrder = data;
            }
            // Refresh list if visible
            const dashView = document.getElementById('view-dashboard');
            if (dashView && dashView.classList.contains('active')) {
                this.loadOrders().catch(() => {});
            }
        } else if (event === 'sales:created' || event === 'sales:updated') {
            const salesView = document.getElementById('view-sales');
            if (salesView && salesView.classList.contains('active')) {
                this.loadSales().catch(() => {});
            }
        } else if (event.startsWith('inventory:')) {
            const inventoryView = document.getElementById('view-inventory');
            if (inventoryView && inventoryView.classList.contains('active')) {
                this.loadInventory().catch(() => {});
            }
        } else if (event === 'settings:updated' && data) {
            this.applyThemeMode(data.theme_mode);
            this.applyBusinessName(data.business_name);
        }
    },

    setupDevPanel() {
        // No-op for web client (no electron dev panel)
    },

    updateClock() {
        const clockEl = document.getElementById('clock');
        if (!clockEl) return;
        const now = new Date();
        const dateOptions = { weekday: 'short', day: 'numeric', month: 'short' };
        let dateStr = now.toLocaleDateString('es-MX', dateOptions);
        dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
        const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
        let timeStr = now.toLocaleTimeString('es-MX', timeOptions).toUpperCase();
        timeStr = timeStr.replace(/\./g, '').trim();
        clockEl.innerHTML = `<span class="clock-date"><i class="fa-regular fa-calendar"></i> ${dateStr}</span><span class="clock-divider"></span><span class="clock-time"><i class="fa-regular fa-clock"></i> ${timeStr}</span>`;
    },

    setupSidebarCollapse() {
        let collapsed = false;
        try { collapsed = localStorage.getItem('flashfix.sidebarCollapsed') === '1'; } catch (_) {}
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
            icon.className = this.sidebarCollapsed ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left';
        }
        const brand = document.getElementById('sidebar-business-name');
        if (brand) {
            const businessName = this.currentAppSettings?.business_name || 'FlashFix';
            brand.textContent = this.sidebarCollapsed ? this.getBusinessInitials(businessName) : businessName;
        }
        if (persist) {
            try { localStorage.setItem('flashfix.sidebarCollapsed', this.sidebarCollapsed ? '1' : '0'); } catch (_) {}
        }
    },

    toggleSidebarCollapse() {
        this.setSidebarCollapsed(!this.sidebarCollapsed);
    },

    getBusinessInitials(name) {
        return String(name || 'FF').trim().split(/\s+/).map(w => w.charAt(0)).join('').toUpperCase();
    },

    showView(viewId) {
        this.clearEvidencePolling();
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const target = document.getElementById(`view-${viewId}`);
        if (target) target.classList.add('active');

        const titles = {
            overview: 'Visión General',
            dashboard: 'Ordenes',
            'order-form': document.getElementById('form-order-id')?.value ? 'Editar Orden' : 'Nueva Orden',
            'order-detail': 'Detalle de Orden',
            sales: 'Panel de ventas',
            'sale-form': 'Nueva Venta',
            'sale-detail': 'Detalle de venta',
            inventory: 'Inventario',
            'product-form': document.getElementById('form-product-id')?.value ? 'Editar Producto' : 'Nuevo Producto',
            'product-detail': 'Detalle de Producto',
            reports: 'Reportes',
            settings: 'Configuraciones'
        };
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) pageTitle.textContent = titles[viewId] || 'FlashFix';

        if (viewId === 'order-form' && !document.getElementById('form-order-id')?.value) {
            document.getElementById('order-form')?.reset();
        } else if (viewId !== 'order-form') {
            const formOrderId = document.getElementById('form-order-id');
            if (formOrderId) formOrderId.value = '';
        }
        if (viewId === 'sale-form') this.resetSaleForm();

        if      (viewId === 'dashboard')  this.loadOrders().catch(() => {});
        else if (viewId === 'overview')   this.loadDashboardStats().catch(() => {});
        else if (viewId === 'sales')      this.loadSales().catch(() => {});
        else if (viewId === 'inventory')  this.loadInventory().catch(() => {});
        else if (viewId === 'reports')    this.loadReport().catch(() => {});
        else if (viewId === 'settings')   this.loadSettings().catch(() => {});
    },

    getBadgeClass(status) {
        if (!status) return '';
        return 'status-' + status.toLowerCase().replace(/ /g, '-');
    },

    getWarrantyBadgeClass(status) {
        const n = String(status || '').toLowerCase();
        if (n === 'vigente') return 'warranty-vigente';
        if (n === 'vencida') return 'warranty-vencida';
        if (n === 'actualizar garantía' || n === 'actualizar garantia') return 'warranty-pendiente';
        if (n === 'archivada') return 'warranty-archivada';
        if (n === 'papelera') return 'warranty-papelera';
        if (n === 'cancelada') return 'warranty-sin';
        return 'warranty-sin';
    },

    // Product QR modal (web version)
    closeProductWebQrModal() {
        const modal = document.getElementById('product-web-qr-modal');
        if (modal) modal.hidden = true;
    }
};

window.app = App;
App.init().catch(err => console.error('Error al iniciar app web:', err));
