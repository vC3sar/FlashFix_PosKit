export const settingsMethods = {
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

            const autostartCheckbox = document.getElementById('settings-inventory-server-autostart');
            if (autostartCheckbox) {
                autostartCheckbox.checked = !!this.currentAppSettings.inventory_server_autostart;
            }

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

    async saveInventoryServerSettings() {
        const checkbox = document.getElementById('settings-inventory-server-autostart');
        if (!checkbox) return;

        const autostart = checkbox.checked;
        console.log('saveInventoryServerSettings called, checkbox value:', autostart);
        this.renderSettingsInventoryServerStatus('Guardando preferencia...', 'info');

        try {
            const settings = await window.api.settings.update({ inventory_server_autostart: autostart });
            console.log('settings update result:', settings);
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
    }
};
