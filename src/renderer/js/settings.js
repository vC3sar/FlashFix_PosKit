export const settingsMethods = {
    normalizeThemeMode(mode) {
        const normalized = String(mode || '').trim().toLowerCase();
        if (normalized === 'light' || normalized === 'dark' || normalized === 'system' || normalized === 'purple-lowspec') {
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
        const lowspecLink = document.getElementById('lowspec-theme-stylesheet');
        const themeSelect = document.getElementById('settings-theme-mode');

        this.currentAppSettings = {
            ...(this.currentAppSettings || {}),
            theme_mode: nextMode
        };

        if (themeLink) {
            themeLink.disabled = (effectiveMode !== 'dark' && effectiveMode !== 'purple-lowspec');
        }
        if (lowspecLink) {
            lowspecLink.disabled = effectiveMode !== 'purple-lowspec';
        }

        document.documentElement.dataset.themeMode = nextMode;
        document.documentElement.style.colorScheme = (effectiveMode === 'purple-lowspec' ? 'dark' : effectiveMode);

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
            this.currentAppSettings = {
                ...(this.currentAppSettings || {}),
                ...(settings || {})
            };
            this.applyBusinessName(settings?.business_name);
            this.applyThemeMode(this.getStoredThemeMode(), { updateSelect: true, saveCache: true });
            return settings;
        } catch (e) {
            this.applyBusinessName(this.currentAppSettings?.business_name || 'ReparaCell Cabada');
            this.applyThemeMode(this.getStoredThemeMode(), { updateSelect: true, saveCache: true });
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

        const logoUrlInput = document.getElementById('settings-business-logo-url');
        const previewContainer = document.getElementById('settings-business-logo-preview-container');
        const previewImg = document.getElementById('settings-business-logo-preview');
        const logoData = this.currentAppSettings?.business_logo;

        if (logoUrlInput && logoData) {
            if (!logoData.startsWith('data:image')) {
                logoUrlInput.value = logoData;
            } else {
                logoUrlInput.value = '';
                logoUrlInput.placeholder = 'Imagen local subida...';
            }
            if (previewImg && previewContainer) {
                previewImg.src = logoData;
                previewContainer.style.display = 'block';
            }
        } else if (previewContainer) {
            if (logoUrlInput) {
                logoUrlInput.value = '';
                logoUrlInput.placeholder = 'https://ejemplo.com/logo.png';
            }
            previewContainer.style.display = 'none';
            if (previewImg) previewImg.src = '';
        }

        const appLogo = document.getElementById('app-logo');
        const iconWrapper = document.getElementById('brand-icon-wrapper');
        if (appLogo) {
            if (logoData) {
                appLogo.src = logoData;
                appLogo.style.display = 'block';
                if (iconWrapper) iconWrapper.style.display = 'none';
            } else {
                appLogo.style.display = 'none';
                if (iconWrapper) iconWrapper.style.display = 'flex';
            }
        }
        
        const loginLogo = document.getElementById('login-app-logo');
        const loginIconWrapper = document.getElementById('login-brand-icon');
        if (loginLogo) {
            if (logoData) {
                loginLogo.src = logoData;
                loginLogo.style.display = 'block';
                if (loginIconWrapper) loginIconWrapper.style.display = 'none';
            } else {
                loginLogo.style.display = 'none';
                if (loginIconWrapper) loginIconWrapper.style.display = 'flex';
            }
        }
        
        const loginName = document.getElementById('login-business-name');
        if (loginName) {
            loginName.textContent = nextName;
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
            this.applyThemeMode(this.getStoredThemeMode(), { updateSelect: true, saveCache: true });

            const businessInput = document.getElementById('settings-business-name');
            if (businessInput && businessInput.value !== this.currentAppSettings.business_name) {
                businessInput.value = this.currentAppSettings.business_name;
            }

            // Setup logo file input listener
            const logoFileInput = document.getElementById('settings-business-logo-file');
            const logoUrlInput = document.getElementById('settings-business-logo-url');
            const previewContainer = document.getElementById('settings-business-logo-preview-container');
            const previewImg = document.getElementById('settings-business-logo-preview');
            const btnRemoveLogo = document.getElementById('btn-remove-logo');

            if (logoFileInput) {
                logoFileInput.addEventListener('change', (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                            if (previewImg && previewContainer) {
                                previewImg.src = evt.target.result;
                                previewContainer.style.display = 'block';
                            }
                            if (logoUrlInput) {
                                logoUrlInput.value = '';
                                logoUrlInput.placeholder = 'Imagen local cargada (lista para guardar)';
                            }
                        };
                        reader.readAsDataURL(file);
                    }
                });
            }

            if (logoUrlInput) {
                logoUrlInput.addEventListener('input', (e) => {
                    const url = e.target.value.trim();
                    if (url && previewImg && previewContainer) {
                        previewImg.src = url;
                        previewContainer.style.display = 'block';
                        if (logoFileInput) logoFileInput.value = '';
                    } else if (!url && previewContainer) {
                        previewContainer.style.display = 'none';
                    }
                });
            }

            if (btnRemoveLogo) {
                btnRemoveLogo.addEventListener('click', () => {
                    if (previewImg) previewImg.src = '';
                    if (previewContainer) previewContainer.style.display = 'none';
                    if (logoUrlInput) {
                        logoUrlInput.value = '';
                        logoUrlInput.placeholder = 'https://ejemplo.com/logo.png';
                    }
                    if (logoFileInput) logoFileInput.value = '';
                });
            }

            const themeModeInput = document.getElementById('settings-theme-mode');
            if (themeModeInput && themeModeInput.value !== this.getStoredThemeMode()) {
                themeModeInput.value = this.getStoredThemeMode();
            }

            const autostartCheckbox = document.getElementById('settings-inventory-server-autostart');
            if (autostartCheckbox) {
                autostartCheckbox.checked = !!this.currentAppSettings.inventory_server_autostart;
            }

            const appServerAutostartCheckbox = document.getElementById('settings-app-server-autostart');
            if (appServerAutostartCheckbox) {
                appServerAutostartCheckbox.checked = !!this.currentAppSettings.app_server_autostart;
            }
            await this.loadAppServerStatus().catch(() => {});

            const orders = Number(counts.orders || 0);
            const sales = Number(counts.sales || 0);
            const meta = document.getElementById('settings-meta');
            if (meta) {
                meta.textContent = `Hay ${orders} órdenes y ${sales} ventas registradas.`;
            }
            this.renderSettingsBusinessStatus('El nombre del negocio controla el sidebar, PDFs y mensajes.', 'info');
            this.renderSettingsThemeStatus('El tema visual se guarda y se aplica a la interfaz.', 'info');
            this.renderSettingsInventoryServerStatus('Guarda tu preferencia de inicio automático.', 'info');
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

        // Cargar configuración de modo (Solo en Electron)
        await this.loadAppModeSettings().catch(() => {});
    },

    async loadAppModeSettings() {
        const appModeCard = document.getElementById('app-mode-card');
        const modeSelect = document.getElementById('settings-electron-mode');
        const urlGroup = document.getElementById('settings-remote-url-group');
        const urlInput = document.getElementById('settings-remote-server-url');

        if (!window.api?.config) {
            if (appModeCard) appModeCard.style.display = 'none';
            return;
        }

        try {
            const config = await window.api.config.get();
            if (modeSelect) {
                modeSelect.value = config.electron_mode || 'full';
                
                // Show/hide URL input based on selection
                modeSelect.addEventListener('change', () => {
                    urlGroup.style.display = modeSelect.value === 'client-only' ? 'block' : 'none';
                });
                // Initial state
                urlGroup.style.display = modeSelect.value === 'client-only' ? 'block' : 'none';
            }
            if (urlInput) {
                urlInput.value = config.remote_server_url || '';
            }
        } catch (e) {
            this.renderSettingsAppModeStatus('No se pudo cargar la configuración del modo: ' + e.message, 'error');
        }
    },

    renderSettingsAppModeStatus(message, variant = 'default') {
        const status = document.getElementById('settings-electron-mode-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    async saveAppModeSettings() {
        if (!window.api?.config) return;

        const modeSelect = document.getElementById('settings-electron-mode');
        const urlInput = document.getElementById('settings-remote-server-url');
        
        if (!modeSelect || !urlInput) return;

        const mode = modeSelect.value;
        let url = (urlInput.value || '').trim();

        if (mode === 'client-only' && !url) {
            this.renderSettingsAppModeStatus('Debes especificar la URL del servidor remoto.', 'warning');
            return;
        }

        // Auto prepender http:// si falta
        if (mode === 'client-only' && !url.startsWith('http')) {
            url = 'http://' + url;
        }

        this.renderSettingsAppModeStatus('Guardando configuración y reiniciando...', 'info');

        try {
            await window.api.config.save({
                electron_mode: mode,
                remote_server_url: url
            });
            
            // Reiniciar la app
            if (window.api.app && window.api.app.relaunch) {
                window.api.app.relaunch();
            } else {
                this.renderSettingsAppModeStatus('Guardado. Por favor, reinicia la aplicación manualmente.', 'success');
            }
        } catch (e) {
            this.renderSettingsAppModeStatus('Error al guardar: ' + e.message, 'error');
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

    renderSettingsInventoryServerStatus(message, variant = 'default') {
        const status = document.getElementById('settings-inventory-server-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    async saveBusinessName() {
        const input = document.getElementById('settings-business-name');
        const previewImg = document.getElementById('settings-business-logo-preview');
        if (!input) return;

        const nextName = String(input.value || '').trim();
        if (!nextName) {
            this.renderSettingsBusinessStatus('Escribe un nombre válido.', 'warning');
            return;
        }

        let nextLogo = '';
        if (previewImg && previewImg.src && previewImg.src !== window.location.href) {
            nextLogo = previewImg.src;
        }

        this.renderSettingsBusinessStatus('Guardando identidad del negocio...', 'info');

        try {
            const settings = await window.api.settings.update({ 
                business_name: nextName,
                business_logo: nextLogo
            });
            this.currentAppSettings = {
                ...(this.currentAppSettings || {}),
                ...(settings || {})
            };
            this.applyBusinessName(this.currentAppSettings.business_name);
            this.renderSettingsBusinessStatus('Identidad actualizada correctamente.', 'success');
        } catch (e) {
            this.renderSettingsBusinessStatus('No se pudo guardar la identidad: ' + e.message, 'error');
        }
    },

    async saveThemeMode() {
        const select = document.getElementById('settings-theme-mode');
        if (!select) return;

        const nextMode = this.normalizeThemeMode(select.value);
        this.renderSettingsThemeStatus('Guardando tema visual local...', 'info');

        try {
            this.applyThemeMode(nextMode, { updateSelect: true, saveCache: true });
            this.renderSettingsThemeStatus('Tema actualizado en este dispositivo.', 'success');
        } catch (e) {
            this.renderSettingsThemeStatus('No se pudo guardar el tema: ' + e.message, 'error');
        }
    },

    async saveInventoryServerSettings() {
        const checkbox = document.getElementById('settings-inventory-server-autostart');
        if (!checkbox) return;

        const autostart = checkbox.checked;
        this.renderSettingsInventoryServerStatus('Guardando preferencia...', 'info');

        try {
            const settings = await window.api.settings.update({ inventory_server_autostart: autostart });
            this.currentAppSettings = {
                ...(this.currentAppSettings || {}),
                ...(settings || {})
            };
            this.renderSettingsInventoryServerStatus('Preferencia actualizada correctamente.', 'success');
        } catch (e) {
            this.renderSettingsInventoryServerStatus('No se pudo guardar la preferencia: ' + e.message, 'error');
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

    renderSettingsAppServerStatus(message, variant = 'default') {
        const status = document.getElementById('settings-app-server-status');
        if (!status) return;
        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    async loadAppServerStatus() {
        if (!window.api?.appServer) return;
        try {
            const info = await window.api.appServer.getStatus();
            const card = document.getElementById('app-server-status-card');
            const badge = document.getElementById('app-server-status-badge');
            const urlLink = document.getElementById('app-server-url-link');
            const btnStart = document.getElementById('btn-start-app-server');
            const btnStop = document.getElementById('btn-stop-app-server');

            if (card) card.style.display = info.active ? '' : 'none';
            if (badge) {
                badge.textContent = info.active ? 'Activo' : 'Detenido';
                badge.style.color = info.active ? 'var(--success)' : 'var(--text-muted)';
            }
            if (urlLink && info.baseUrl) {
                urlLink.href = info.baseUrl;
                urlLink.textContent = info.baseUrl;
            }
            if (btnStart) btnStart.disabled = info.active;
            if (btnStop) btnStop.disabled = !info.active;
        } catch (e) {
            // No critical
        }
    },

    async startAppServer() {
        if (!window.api?.appServer) return;
        this.renderSettingsAppServerStatus('Iniciando App HTTP Server...', 'info');
        const btnStart = document.getElementById('btn-start-app-server');
        const btnStop = document.getElementById('btn-stop-app-server');
        if (btnStart) btnStart.disabled = true;
        try {
            const info = await window.api.appServer.start();
            if (info.warning) {
                this.renderSettingsAppServerStatus(`⚠ Servidor iniciado. ${info.warning}`, 'warning');
            } else {
                this.renderSettingsAppServerStatus(`Servidor activo en ${info.baseUrl}`, 'success');
            }
        } catch (e) {
            this.renderSettingsAppServerStatus('Error al iniciar: ' + e.message, 'error');
            if (btnStart) btnStart.disabled = false;
        }
        await this.loadAppServerStatus();
    },

    async stopAppServer() {
        if (!window.api?.appServer) return;
        this.renderSettingsAppServerStatus('Deteniendo App HTTP Server...', 'info');
        const btnStop = document.getElementById('btn-stop-app-server');
        if (btnStop) btnStop.disabled = true;
        try {
            await window.api.appServer.stop();
            this.renderSettingsAppServerStatus('Servidor detenido.', 'success');
        } catch (e) {
            this.renderSettingsAppServerStatus('Error al detener: ' + e.message, 'error');
        }
        await this.loadAppServerStatus();
    },

    async saveAppServerSettings() {
        const checkbox = document.getElementById('settings-app-server-autostart');
        if (!checkbox) return;
        const autostart = checkbox.checked;
        this.renderSettingsAppServerStatus('Guardando preferencia...', 'info');
        try {
            const settings = await window.api.settings.update({ app_server_autostart: autostart });
            this.currentAppSettings = { ...(this.currentAppSettings || {}), ...(settings || {}) };
            this.renderSettingsAppServerStatus('Preferencia guardada.', 'success');
        } catch (e) {
            this.renderSettingsAppServerStatus('No se pudo guardar: ' + e.message, 'error');
        }
    },

    // ─── Accesibilidad / Atajos globales ──────────────────────────────────────

    /**
     * Carga los atajos guardados en localStorage y los aplica al estado de la app.
     */
    loadShortcuts() {
        const DEFAULTS = {
            newOrder: { ctrl: true, shift: true, alt: false, key: 'O' },
            newSale:  { ctrl: true, shift: true, alt: false, key: 'V' }
        };
        try {
            const raw = localStorage.getItem('flashfix.shortcuts');
            if (raw) {
                const parsed = JSON.parse(raw);
                this.shortcuts = {
                    newOrder: { ...DEFAULTS.newOrder, ...(parsed.newOrder || {}) },
                    newSale:  { ...DEFAULTS.newSale,  ...(parsed.newSale  || {}) }
                };
            } else {
                this.shortcuts = { ...DEFAULTS };
            }
        } catch (_) {
            this.shortcuts = { ...DEFAULTS };
        }
    },

    /**
     * Persiste el estado actual de `this.shortcuts` en localStorage.
     */
    saveShortcuts() {
        try {
            localStorage.setItem('flashfix.shortcuts', JSON.stringify(this.shortcuts));
        } catch (_) {}
    },

    /**
     * Registra el listener global para los atajos de teclado.
     * Llama de nuevo cuando se actualicen los shortcuts para reusar el mismo handler.
     */
    setupGlobalShortcuts() {
        if (this._globalShortcutHandler) {
            document.removeEventListener('keydown', this._globalShortcutHandler);
        }

        this._globalShortcutHandler = (event) => {
            // Ignorar si el foco está en un input / textarea / select
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

            const match = (sc) =>
                !!sc.key &&
                event.key.toUpperCase() === sc.key.toUpperCase() &&
                !!event.ctrlKey  === !!sc.ctrl &&
                !!event.shiftKey === !!sc.shift &&
                !!event.altKey   === !!sc.alt;

            if (match(this.shortcuts.newOrder)) {
                event.preventDefault();
                // Navegar a nueva orden
                const formOrderId = document.getElementById('form-order-id');
                if (formOrderId) formOrderId.value = '';
                const orderForm = document.getElementById('order-form');
                if (orderForm) orderForm.reset();
                this.showView('order-form');
                // Resaltar el nav item correspondiente
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                document.querySelector('.nav-item[data-view="order-form"]')?.classList.add('active');
            } else if (match(this.shortcuts.newSale)) {
                event.preventDefault();
                this.resetSaleForm();
                this.showView('sale-form');
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            }
        };

        document.addEventListener('keydown', this._globalShortcutHandler);
    },

    /**
     * Devuelve una cadena legible para el atajo, ej. "Ctrl + Shift + O"
     */
    formatShortcut(sc) {
        if (!sc || !sc.key) return '—';
        const parts = [];
        if (sc.ctrl)  parts.push('Ctrl');
        if (sc.alt)   parts.push('Alt');
        if (sc.shift) parts.push('Shift');
        parts.push(sc.key.toUpperCase());
        return parts.join(' + ');
    },

    /**
     * Rellena los inputs de la sección Accesibilidad con los valores actuales.
     */
    loadAccessibilityUI() {
        this.loadShortcuts();

        const renderRow = (id, sc) => {
            const ctrlCb  = document.getElementById(`sc-${id}-ctrl`);
            const shiftCb = document.getElementById(`sc-${id}-shift`);
            const altCb   = document.getElementById(`sc-${id}-alt`);
            const keyIn   = document.getElementById(`sc-${id}-key`);
            const preview = document.getElementById(`sc-${id}-preview`);
            if (ctrlCb)  ctrlCb.checked  = !!sc.ctrl;
            if (shiftCb) shiftCb.checked = !!sc.shift;
            if (altCb)   altCb.checked   = !!sc.alt;
            if (keyIn)   keyIn.value     = sc.key || '';
            if (preview) preview.textContent = this.formatShortcut(sc);
        };

        renderRow('new-order', this.shortcuts.newOrder);
        renderRow('new-sale',  this.shortcuts.newSale);
    },

    /**
     * Lee los inputs de la UI de Accesibilidad, guarda y re-registra el handler.
     */
    saveAccessibilitySettings() {
        const readRow = (id) => {
            const ctrlCb  = document.getElementById(`sc-${id}-ctrl`);
            const shiftCb = document.getElementById(`sc-${id}-shift`);
            const altCb   = document.getElementById(`sc-${id}-alt`);
            const keyIn   = document.getElementById(`sc-${id}-key`);
            return {
                ctrl:  ctrlCb  ? ctrlCb.checked  : false,
                shift: shiftCb ? shiftCb.checked : false,
                alt:   altCb   ? altCb.checked   : false,
                key:   (keyIn  ? keyIn.value.trim().toUpperCase() : '') || ''
            };
        };

        const newOrder = readRow('new-order');
        const newSale  = readRow('new-sale');

        const statusEl = document.getElementById('accessibility-status');
        const show = (msg, ok) => {
            if (!statusEl) return;
            statusEl.innerHTML = `<span class="${ok ? 'status-success' : 'status-error'}"><i class="fa-solid fa-${ok ? 'check' : 'triangle-exclamation'}"></i> ${msg}</span>`;
        };

        if (!newOrder.key || !newSale.key) {
            show('Cada atajo debe tener al menos una tecla asignada.', false);
            return;
        }

        this.shortcuts = { newOrder, newSale };
        this.saveShortcuts();
        this.setupGlobalShortcuts();

        // Actualizar previews
        document.getElementById('sc-new-order-preview').textContent = this.formatShortcut(newOrder);
        document.getElementById('sc-new-sale-preview').textContent  = this.formatShortcut(newSale);

        show('Atajos actualizados correctamente.', true);
    },

    /**
     * Restaura los atajos predeterminados.
     */
    resetAccessibilitySettings() {
        this.shortcuts = {
            newOrder: { ctrl: true, shift: true, alt: false, key: 'O' },
            newSale:  { ctrl: true, shift: true, alt: false, key: 'V' }
        };
        this.saveShortcuts();
        this.setupGlobalShortcuts();
        this.loadAccessibilityUI();

        const statusEl = document.getElementById('accessibility-status');
        if (statusEl) {
            statusEl.innerHTML = `<span class="status-success"><i class="fa-solid fa-check"></i> Atajos restablecidos a los valores predeterminados.</span>`;
        }
    }
};

