import { formatMethods } from './formatters.js';
import { chartMethods } from './charts.js';
import { backupMethods } from './backups.js';
import { evidenceMethods } from './evidenceCapture.js';
import { orderMethods } from './orders.js';
import { saleMethods } from './sales.js';
import { dashboardMethods } from './dashboard.js';
import { settingsMethods } from './settings.js';
import { reportsMethods } from './reports.js';
import { inventoryMethods } from './inventory.js';
import { patternCaptureMethods } from './patternCapture.js';
import { quotationMethods } from './quotations.js';
import { posExtraMethods } from './pos-extras.js';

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
    ...patternCaptureMethods,
    ...quotationMethods,
    ...posExtraMethods,

    async init() {
        this.isDev = !!window.api.runtime?.isDev;
        this.applyThemeMode(this.getStoredThemeMode());
        
        // Cargar vistas modulares de HTML
        await this.loadViews();

        // Cargar vista pública (logo, nombre, tema) antes de auth
        try {
            await this.loadPublicAppSettings();
        } catch(e) {}

        // Auth FIRST: bind form y mostrar overlay antes de cualquier otra cosa
        this.bindLoginForm();
        window.addEventListener('flashfix:unauthorized', () => {
            this.showLoginOverlay(true);
        });
        await this.showLoginOverlay();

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
        this.setupKpiCajaPrivacy();
        this.setupDevPanel();
        this.setupSystemThemeListener();
        this.loadAppSettings().catch(() => {});
        this.initReports();
        this.setupSalesAutocomplete();
        this.initInventory();
        this.setupPatternCapture();
        this.initQuotations();
        this.updateClock();
        setInterval(() => this.updateClock(), 60000);

        // Atajos de teclado globales
        this.loadShortcuts();
        this.setupGlobalShortcuts();

        // Aplica preferencias visuales y de accesibilidad
        this.applyTextScale(this.loadTextScale());
        this.applyBorderRadius(this.loadBorderRadius());
        this.applyReducedMotion(this.loadReducedMotion());
        this.applyDensity(this.loadDensity());
        this.restoreZoom();
        this.applySidebarLocked(this.getPreference('sidebarLocked', '0') === '1');
        this.applyStartFullscreen();
        this.setupAutoLock();

        // Al iniciar, mostrar la vista configurada como inicio
        try {
            const startView = this.getStartView();
            this.showView(startView);
        } catch (_) {
            this.showView('sale-form');
        }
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
            'sale-detail',
            'quotations'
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
                
                // Si es el botón de "Otros", alternar el estado del desplegable
                if (e.currentTarget.id === 'btn-toggle-otros') {
                    const dropdown = document.getElementById('nav-dropdown-otros');
                    if (dropdown) {
                        dropdown.classList.toggle('is-open');
                    }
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

        document.getElementById('btn-search').addEventListener('click', () => this.loadOrders());
        document.getElementById('btn-new-order-dashboard')?.addEventListener('click', () => {
            this.showView('order-form');
        });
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
        const salesStatusFilter = document.getElementById('sales-status-filter');
        if (salesStatusFilter) {
            salesStatusFilter.addEventListener('change', () => this.scheduleSalesSearch(0));
        }

        const btnSaveBusiness = document.getElementById('btn-save-business-name');
        if (btnSaveBusiness) {
            btnSaveBusiness.addEventListener('click', () => this.saveBusinessName());
        }

        const btnSaveContactInfo = document.getElementById('btn-save-contact-info');
        if (btnSaveContactInfo) {
            btnSaveContactInfo.addEventListener('click', () => this.saveContactInfo());
        }

        const btnSavePdfTexts = document.getElementById('btn-save-pdf-texts');
        if (btnSavePdfTexts) {
            btnSavePdfTexts.addEventListener('click', () => this.savePdfTexts());
        }

        const btnSaveTheme = document.getElementById('btn-save-theme-mode');
        if (btnSaveTheme) {
            btnSaveTheme.addEventListener('click', () => this.saveThemeMode());
        }

        const btnSaveAppMode = document.getElementById('btn-save-electron-mode');
        if (btnSaveAppMode) {
            btnSaveAppMode.addEventListener('click', () => this.saveAppModeSettings());
        }

        const autostartCheckbox = document.getElementById('settings-inventory-server-autostart');
        if (autostartCheckbox) {
            autostartCheckbox.addEventListener('change', () => this.saveInventoryServerSettings());
        }

        const appServerAutostartCheckbox = document.getElementById('settings-app-server-autostart');
        if (appServerAutostartCheckbox) {
            appServerAutostartCheckbox.addEventListener('change', () => this.saveAppServerSettings());
        }

        const clearConfirm = document.getElementById('settings-clear-confirm');
        if (clearConfirm) {
            clearConfirm.addEventListener('input', () => this.updateSettingsClearButtonState());
        }

        const btnClearSalesOrders = document.getElementById('btn-clear-sales-orders');
        if (btnClearSalesOrders) {
            btnClearSalesOrders.addEventListener('click', () => this.clearSalesAndOrdersData());
        }

        const btnRefreshSettings = document.getElementById('btn-refresh-settings-status');
        if (btnRefreshSettings) {
            btnRefreshSettings.addEventListener('click', () => this.loadSettings());
        }

        const btnChooseBackup = document.getElementById('btn-choose-backup-folder');
        if (btnChooseBackup) {
            btnChooseBackup.addEventListener('click', () => this.chooseBackupFolder());
        }

        const btnResetBackup = document.getElementById('btn-reset-backup-folder');
        if (btnResetBackup) {
            btnResetBackup.addEventListener('click', () => this.resetBackupFolder());
        }

        const btnBackupNow = document.getElementById('btn-backup-now');
        if (btnBackupNow) {
            btnBackupNow.addEventListener('click', () => this.createBackupNow());
        }

        const btnRefreshBackups = document.getElementById('btn-refresh-backups');
        if (btnRefreshBackups) {
            btnRefreshBackups.addEventListener('click', () => this.loadBackupSettings());
        }

        const btnExportData = document.getElementById('btn-export-data');
        if (btnExportData) {
            btnExportData.addEventListener('click', () => this.exportData());
        }

        const btnImportData = document.getElementById('btn-import-data');
        if (btnImportData) {
            btnImportData.addEventListener('click', () => this.importData());
        }

        const backupAutoEnabled = document.getElementById('backup-auto-enabled');
        if (backupAutoEnabled) {
            backupAutoEnabled.addEventListener('change', () => this.saveBackupPreferences());
        }

        const backupMaxBackups = document.getElementById('backup-max-backups');
        if (backupMaxBackups) {
            backupMaxBackups.addEventListener('change', () => this.saveBackupPreferences());
        }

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

        const btnConfirmRestore = document.getElementById('btn-confirm-restore-backup');
        if (btnConfirmRestore) {
            btnConfirmRestore.addEventListener('click', () => this.confirmRestoreBackup());
        }

        const btnDismissRestore = document.getElementById('btn-dismiss-restore-backup');
        if (btnDismissRestore) {
            btnDismissRestore.addEventListener('click', () => this.hideBackupRestoreModal());
        }

        const btnDismissRestoreBottom = document.getElementById('btn-dismiss-restore-backup-bottom');
        if (btnDismissRestoreBottom) {
            btnDismissRestoreBottom.addEventListener('click', () => this.hideBackupRestoreModal());
        }
        document.getElementById('btn-new-sale')?.addEventListener('click', () => {
            this.showView('sale-form');
        });
        document.getElementById('btn-cancel-sale-form')?.addEventListener('click', () => this.showView('sales'));
        document.getElementById('btn-add-sale-item')?.addEventListener('click', () => this.addSaleCartItem());
        document.getElementById('btn-complete-sale')?.addEventListener('click', () => this.completeSale({ printTicket: false }));
        document.getElementById('sale-payment-method')?.addEventListener('change', () => this.updateSalePaymentFields());
        document.getElementById('btn-back-sales').addEventListener('click', () => this.showView('sales'));
        document.getElementById('btn-sale-ticket').addEventListener('click', () => this.generateSaleTicket());
        document.getElementById('btn-sale-thermal-print')?.addEventListener('click', () => this.printCurrentSaleThermal());
        document.getElementById('btn-sale-partial-return')?.addEventListener('click', () => this.openPosReturnModal(this.currentSale));
        document.getElementById('btn-sale-whatsapp').addEventListener('click', () => this.openSaleWhatsApp());
        document.getElementById('btn-cancel-sale').addEventListener('click', () => this.cancelCurrentSale());
        document.getElementById('btn-confirm-cancel-sale').addEventListener('click', () => this.confirmCancelCurrentSale());
        document.getElementById('btn-dismiss-cancel-sale').addEventListener('click', () => this.hideSaleCancelPanel());
        document.getElementById('btn-dismiss-cancel-sale-bottom').addEventListener('click', () => this.hideSaleCancelPanel());

        const btnEditSaleNote = document.getElementById('btn-edit-sale-note');
        if (btnEditSaleNote) {
            btnEditSaleNote.addEventListener('click', () => this.showSaleNoteEditBox());
        }
        const btnCancelSaleNoteEdit = document.getElementById('btn-cancel-sale-note-edit');
        if (btnCancelSaleNoteEdit) {
            btnCancelSaleNoteEdit.addEventListener('click', () => this.hideSaleNoteEditBox());
        }
        const btnSaveSaleNote = document.getElementById('btn-save-sale-note');
        if (btnSaveSaleNote) {
            btnSaveSaleNote.addEventListener('click', () => this.saveSaleNoteUpdate());
        }

        const btnGenerateReport = document.getElementById('btn-generate-report');
        if (btnGenerateReport) {
            btnGenerateReport.addEventListener('click', () => this.loadReport());
        }
        const btnExportReportPdf = document.getElementById('btn-export-report-pdf');
        if (btnExportReportPdf) {
            btnExportReportPdf.addEventListener('click', () => this.exportReportPdf());
        }
        document.querySelectorAll('.btn-report-shortcut').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setQuickDateRange(e.currentTarget.dataset.range);
            });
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

        // Event delegation para los tabs de Tops (Marcas/Modelos/Tipos)
        // Usar delegation en el contenedor evita problemas de timing y z-index
        const viewsContainer = document.getElementById('views-container');
        if (viewsContainer) {
            viewsContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.tab-sub-btn');
                if (!btn) return;
                const topType = btn.dataset.top;
                if (!topType) return;
                // Quitar active de todos los tab-sub-btn hermanos dentro del mismo contenedor padre
                const tabsWrapper = btn.closest('.tabs-sublevel');
                if (tabsWrapper) {
                    tabsWrapper.querySelectorAll('.tab-sub-btn').forEach(b => b.classList.remove('active'));
                }
                btn.classList.add('active');
                this.renderDashboardTops(topType);
            });
        }

        // Eventos de Inventario
        const inventorySearchInput = document.getElementById('inventory-search-input');
        if (inventorySearchInput) {
            inventorySearchInput.addEventListener('input', () => this.scheduleInventorySearch());
            inventorySearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.loadInventory();
            });
        }
        const inventoryCatFilter = document.getElementById('inventory-category-filter');
        if (inventoryCatFilter) {
            inventoryCatFilter.addEventListener('change', () => this.scheduleInventorySearch(0));
        }
        const inventoryStockFilter = document.getElementById('inventory-stock-filter');
        if (inventoryStockFilter) {
            inventoryStockFilter.addEventListener('change', () => this.scheduleInventorySearch(0));
        }
        const btnInventorySearch = document.getElementById('btn-inventory-search');
        if (btnInventorySearch) {
            btnInventorySearch.addEventListener('click', () => this.loadInventory());
        }
        const btnNewProduct = document.getElementById('btn-new-product');
        if (btnNewProduct) {
            btnNewProduct.addEventListener('click', () => this.newProduct());
        }
        const productForm = document.getElementById('product-form');
        if (productForm) {
            productForm.addEventListener('submit', (e) => this.saveProduct(e));
        }
        const btnCancelProductForm = document.getElementById('btn-cancel-product-form');
        if (btnCancelProductForm) {
            btnCancelProductForm.addEventListener('click', () => this.showView('inventory'));
        }
        const btnBackInventory = document.getElementById('btn-back-inventory');
        if (btnBackInventory) {
            btnBackInventory.addEventListener('click', () => this.showView('inventory'));
        }
        const btnDetailAddSale = document.getElementById('btn-detail-add-sale');
        if (btnDetailAddSale) {
            btnDetailAddSale.addEventListener('click', () => {
                if (this.currentProduct) this.addProductToSale(this.currentProduct.id);
            });
        }
        const btnEditProduct = document.getElementById('btn-edit-product');
        if (btnEditProduct) {
            btnEditProduct.addEventListener('click', () => {
                if (this.currentProduct) this.editProduct(this.currentProduct);
            });
        }
        const btnDeleteProduct = document.getElementById('btn-delete-product');
        if (btnDeleteProduct) {
            btnDeleteProduct.addEventListener('click', () => this.deleteCurrentProduct());
        }
        const btnPrintProductQr = document.getElementById('btn-print-product-qr');
        if (btnPrintProductQr) {
            btnPrintProductQr.addEventListener('click', () => this.printProductQr());
        }
        const btnSaveStockAdjustment = document.getElementById('btn-save-stock-adjustment');
        if (btnSaveStockAdjustment) {
            btnSaveStockAdjustment.addEventListener('click', () => this.applyStockAdjustment());
        }

        // App HTTP Server buttons
        const btnStartAppServer = document.getElementById('btn-start-app-server');
        if (btnStartAppServer) {
            btnStartAppServer.addEventListener('click', () => this.startAppServer());
        }
        const btnStopAppServer = document.getElementById('btn-stop-app-server');
        if (btnStopAppServer) {
            btnStopAppServer.addEventListener('click', () => this.stopAppServer());
        }

        this.bindSettingsTabs();
        document.getElementById('btn-save-pos-settings')?.addEventListener('click', () => this.savePosSettings());
        if (typeof this.initPos === 'function') {
            this.initPos();
        }
        if (typeof this.initPosExtras === 'function') {
            this.initPosExtras();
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

    // ─── Auth ──────────────────────────────────────────────────────────────────
    async showLoginOverlay(force = false) {
        const overlay = document.getElementById('login-overlay');
        if (!overlay) return;

        // Check existing session token (LocalStorage + Cookies)
        const token = window.api?.auth?.getStoredToken ? window.api.auth.getStoredToken() : localStorage.getItem('flashfix.authToken');
        if (token && !force) {
            try {
                const result = await window.api.auth.checkSession();
                if (result?.data?.valid) {
                    overlay.classList.add('is-hidden');
                    return;
                }
                if (result?.isNetworkError) {
                    // Si el servidor o túnel falló temporalmente, no borramos el token
                    console.warn('[FlashFix] Verificación de sesión no concluyente por problema de red o túnel.');
                    overlay.classList.add('is-hidden');
                    return;
                }
                if (result?.data?.valid === false) {
                    if (window.api?.auth?.clearSessionToken) {
                        window.api.auth.clearSessionToken();
                    } else {
                        localStorage.removeItem('flashfix.authToken');
                    }
                }
            } catch (_) {}
        }

        overlay.classList.remove('is-hidden');
        await new Promise((resolve) => {
            overlay._loginResolve = resolve;
        });
    },

    hideLoginOverlay() {
        const overlay = document.getElementById('login-overlay');
        if (!overlay) return;
        overlay.classList.add('is-hidden');
        sessionStorage.setItem('flashfix.authenticated', '1');
        if (overlay._loginResolve) {
            overlay._loginResolve();
            delete overlay._loginResolve;
        }
    },

    async logout() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            try {
                if (window.api?.auth?.logout) {
                    await window.api.auth.logout();
                }
            } catch (_) {}
            if (window.api?.auth?.clearSessionToken) {
                window.api.auth.clearSessionToken();
            } else {
                localStorage.removeItem('flashfix.authToken');
            }
            sessionStorage.removeItem('flashfix.authenticated');
            window.location.reload();
        }
    },

    bindLoginForm() {
        const form = document.getElementById('login-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username')?.value.trim();
            const password = document.getElementById('login-password')?.value;
            const errorBox = document.getElementById('login-error');
            const errorText = document.getElementById('login-error-text');
            const submitBtn = document.getElementById('login-submit-btn');

            if (errorBox) errorBox.classList.remove('is-visible');
            if (submitBtn) submitBtn.disabled = true;

            try {
                const result = await window.api.auth.login(username, password);
                if (result?.ok) {
                    if (result.data?.token) {
                        if (window.api?.auth?.storeSessionToken) {
                            window.api.auth.storeSessionToken(result.data.token);
                        } else {
                            localStorage.setItem('flashfix.authToken', result.data.token);
                        }
                    }
                    this.hideLoginOverlay();
                } else {
                    if (errorText) errorText.textContent = result?.message || 'Usuario o contraseña incorrectos.';
                    if (errorBox) errorBox.classList.add('is-visible');
                    document.getElementById('login-password')?.focus();
                }
            } catch (err) {
                if (errorText) errorText.textContent = err.message || 'Error al iniciar sesión.';
                if (errorBox) errorBox.classList.add('is-visible');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    },

    async loadSecurityCredentials() {
        try {
            const username = await window.api.auth.getSuperadminUsername();
            const currentInput = document.getElementById('security-current-username');
            if (currentInput) currentInput.value = typeof username === 'string' ? username : (username?.username || 'admin');
        } catch (_) {}
    },

    async saveSecurityCredentials() {
        const newUser = document.getElementById('security-new-username')?.value.trim();
        const newPass = document.getElementById('security-new-password')?.value;
        const confirmPass = document.getElementById('security-confirm-password')?.value;
        const statusEl = document.getElementById('settings-security-status');

        const show = (msg, ok) => {
            if (!statusEl) return;
            statusEl.innerHTML = `<span class="${ok ? 'status-success' : 'status-error'}"><i class="fa-solid fa-${ok ? 'check' : 'triangle-exclamation'}"></i> ${msg}</span>`;
        };

        if (!newUser || !newPass) return show('El usuario y la contraseña son obligatorios.', false);
        if (newPass !== confirmPass) return show('Las contraseñas no coinciden.', false);

        try {
            await window.api.auth.changeCredentials(newUser, newPass);
            show('Credenciales actualizadas. Tendrás que volver a iniciar sesión la próxima vez.', true);
            localStorage.removeItem('flashfix.authToken');
            const currentInput = document.getElementById('security-current-username');
            if (currentInput) currentInput.value = newUser;
            document.getElementById('security-new-username').value = '';
            document.getElementById('security-new-password').value = '';
            document.getElementById('security-confirm-password').value = '';
        } catch (err) {
            show(err.message || 'Error al guardar credenciales.', false);
        }
    },

    // ─── Settings Tabs ────────────────────────────────────────────────────────
    bindSettingsTabs() {
        document.querySelectorAll('.settings-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;
                document.querySelectorAll('.settings-tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.settings-tab-panel').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                const panel = document.getElementById(`settings-panel-${tabId}`);
                if (panel) panel.classList.add('active');

                if (tabId === 'security') {
                    this.loadSecurityCredentials().catch(() => {});
                } else if (tabId === 'accessibility') {
                    this.loadAccessibilityUI();
                }
            });
        });

        const btnSaveSecurity = document.getElementById('btn-save-security-credentials');
        if (btnSaveSecurity) {
            btnSaveSecurity.addEventListener('click', () => this.saveSecurityCredentials());
        }

        const btnLogout = document.getElementById('btn-logout');
        if (btnLogout) {
            btnLogout.addEventListener('click', () => this.logout());
        }
    },

    updateClock() {
        const clockEl = document.getElementById('clock');
        if (!clockEl) return;
        
        const now = new Date();
        const is24h = this.loadClock24h ? this.loadClock24h() : false;
        
        const dateOptions = { weekday: 'short', day: 'numeric', month: 'short' };
        let dateStr = now.toLocaleDateString('es-MX', dateOptions);
        // Capitalizar la primera letra del día
        dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
        
        const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: !is24h };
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

    setupKpiCajaPrivacy() {
        const kpiCaja = document.getElementById('kpi-caja');
        if (!kpiCaja) return;

        const isCensored = localStorage.getItem('kpiCajaCensored') !== '0'; // default true
        kpiCaja.classList.toggle('is-censored', isCensored);
        const eye = document.getElementById('kpi-caja-eye');
        if (eye) {
            eye.className = isCensored ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        }

        kpiCaja.addEventListener('click', () => {
            kpiCaja.classList.toggle('is-censored');
            const nowCensored = kpiCaja.classList.contains('is-censored');
            if (eye) {
                eye.className = nowCensored ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
            }
            localStorage.setItem('kpiCajaCensored', nowCensored ? '1' : '0');
        });
    },

    onServerUpdate(evt) {
        if (String(evt || '').startsWith('inventory:') && typeof this.loadPosInventoryCache === 'function') {
            this.loadPosInventoryCache().catch(() => {});
        }
    },

    setSidebarCollapsed(collapsed, persist = true) {
        const sidebar = document.querySelector('.sidebar');
        const toggle = document.getElementById('sidebar-toggle');

        if (!sidebar || !toggle) {
            this.sidebarCollapsed = false;
            const brand = document.getElementById('sidebar-business-name');
            if (brand) {
                brand.textContent = this.currentAppSettings?.business_name || 'ReparaCell Cabada';
            }
            return;
        }

        this.sidebarCollapsed = !!collapsed;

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
        
        if (viewId !== 'order-form' && typeof this.cancelPatternCapture === 'function') {
            this.cancelPatternCapture();
        }

        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const activeView = document.getElementById(`view-${viewId}`);
        activeView.classList.add('active');

        const viewContainer = document.getElementById('views-container');
        if (viewContainer) {
            viewContainer.classList.toggle('is-pos-active', viewId === 'sale-form');
        }

        const navMap = {
            'sale-detail': 'sales',
            'order-detail': 'dashboard',
            'product-form': 'inventory',
            'product-detail': 'inventory'
        };
        const navTarget = navMap[viewId] || viewId;
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.toggle('active', nav.dataset.view === navTarget);
        });
        
        // Forzar un reflow para mitigar bug de inputs en WebKit/Electron tras animación CSS
        void activeView.offsetHeight;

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
        } else if (viewId === 'inventory') {
            title = 'Inventario';
        } else if (viewId === 'product-form') {
            title = document.getElementById('form-product-id').value ? 'Editar Producto' : 'Nuevo Producto';
        } else if (viewId === 'product-detail') {
            title = 'Detalle de Producto';
        } else if (viewId === 'reports') {
            title = 'Reportes';
        } else if (viewId === 'quotations') {
            title = 'Cotizaciones';
        } else if (viewId === 'settings') {
            title = 'Configuraciones';
        }
        document.getElementById('page-title').textContent = title;

        if (viewId === 'order-form') {
            if (this.pendingQuotationSource) {
                const q = this.pendingQuotationSource;
                document.getElementById('order-form').reset();
                document.getElementById('form-order-id').value = '';
                document.getElementById('f-customer_name').value = q.customer_name || '';
                document.getElementById('f-customer_phone').value = q.customer_phone || '';
                document.getElementById('f-device_brand').value = q.device_brand || '';
                document.getElementById('f-device_model').value = q.device_model || '';
                if (q.device_type) document.getElementById('f-device_type').value = q.device_type;
                document.getElementById('f-reported_issue').value = q.reported_issue || '';
                document.getElementById('f-diagnosis').value = q.diagnosis || '';
                document.getElementById('f-total_cost').value = q.total_cost || 0;
                document.getElementById('f-warranty_days').value = q.warranty_days || 30;
                const sourceNote = `[Originada de Cotización ${q.folio}]`;
                document.getElementById('f-internal_notes').value = q.internal_notes ? `${q.internal_notes}\n${sourceNote}` : sourceNote;
            } else if (!document.getElementById('form-order-id').value) {
                document.getElementById('order-form').reset();
            }
        } else {
            const formOrderId = document.getElementById('form-order-id');
            if (formOrderId) formOrderId.value = '';
        }

        if (viewId === 'sale-form' && typeof this.onEnterPosView === 'function') {
            this.onEnterPosView();
        }

        if (viewId === 'dashboard') {
            this.loadOrders().catch(() => {});
        } else if (viewId === 'overview') {
            this.loadDashboardStats().catch(() => {});
        } else if (viewId === 'sales') {
            this.loadSales().catch(() => {});
        } else if (viewId === 'inventory') {
            this.loadInventory().catch(() => {});
        } else if (viewId === 'quotations') {
            this.loadQuotations().catch(() => {});
        } else if (viewId === 'reports') {
            this.loadReport().catch(() => {});
        } else if (viewId === 'settings') {
            this.loadSettings().catch(() => {});
        }
    },

    getBadgeClass(status) {
        if (!status) return '';
        return 'status-' + status.toLowerCase().replace(/ /g, '-');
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
    }
};

window.app = App;
document.addEventListener('DOMContentLoaded', () => App.init());
