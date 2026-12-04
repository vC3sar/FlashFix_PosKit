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

    async loadPublicAppSettings() {
        try {
            if (window.api.settings.getPublicAppSettings) {
                const publicSettings = await window.api.settings.getPublicAppSettings();
                this.currentAppSettings = {
                    ...(this.currentAppSettings || {}),
                    ...publicSettings
                };
                this.applyBusinessName(publicSettings?.business_name);
            }
        } catch(e) {}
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

        const stampUrlInput = document.getElementById('settings-technician-stamp-url');
        const stampPreviewContainer = document.getElementById('settings-technician-stamp-preview-container');
        const stampPreviewImg = document.getElementById('settings-technician-stamp-preview');
        const stampData = this.currentAppSettings?.technician_stamp;

        if (stampUrlInput && stampData) {
            if (!stampData.startsWith('data:image')) {
                stampUrlInput.value = stampData;
            } else {
                stampUrlInput.value = '';
                stampUrlInput.placeholder = 'Imagen local subida...';
            }
            if (stampPreviewImg && stampPreviewContainer) {
                stampPreviewImg.src = stampData;
                stampPreviewContainer.style.display = 'block';
            }
        } else if (stampPreviewContainer) {
            if (stampUrlInput) {
                stampUrlInput.value = '';
                stampUrlInput.placeholder = 'https://ejemplo.com/sello.png';
            }
            stampPreviewContainer.style.display = 'none';
            if (stampPreviewImg) stampPreviewImg.src = '';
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

            const fields = [
                { id: 'settings-business-address', key: 'business_address' },
                { id: 'settings-business-phone', key: 'business_phone' },
                { id: 'settings-business-whatsapp', key: 'business_whatsapp' },
                { id: 'settings-business-email', key: 'business_email' },
                { id: 'settings-business-social', key: 'business_social' },
                { id: 'settings-pdf-footer-msg', key: 'pdf_footer_msg' },
                { id: 'settings-default-warranty', key: 'default_warranty_terms' },
                { id: 'settings-ticket-format', key: 'ticket_format' },
                { id: 'settings-pos-lock-pin', key: 'pos_lock_pin' }
            ];
            fields.forEach(f => {
                const el = document.getElementById(f.id);
                if (el && this.currentAppSettings[f.key] !== undefined) {
                    el.value = this.currentAppSettings[f.key];
                }
            });

            const autoPrintEl = document.getElementById('settings-ticket-auto-print');
            if (autoPrintEl) autoPrintEl.checked = !!this.currentAppSettings.ticket_auto_print;
            const silentPrintEl = document.getElementById('settings-ticket-silent-print');
            if (silentPrintEl) silentPrintEl.checked = !!this.currentAppSettings.ticket_silent_print;
            await this.loadPrinterOptions().catch(() => {});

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

            // Setup stamp file input listener
            const stampFileInput = document.getElementById('settings-technician-stamp-file');
            const stampUrlInput = document.getElementById('settings-technician-stamp-url');
            const stampPreviewContainer = document.getElementById('settings-technician-stamp-preview-container');
            const stampPreviewImg = document.getElementById('settings-technician-stamp-preview');
            const btnRemoveStamp = document.getElementById('btn-remove-stamp');

            if (stampFileInput) {
                stampFileInput.addEventListener('change', (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                            if (stampPreviewImg && stampPreviewContainer) {
                                stampPreviewImg.src = evt.target.result;
                                stampPreviewContainer.style.display = 'block';
                            }
                            if (stampUrlInput) {
                                stampUrlInput.value = '';
                                stampUrlInput.placeholder = 'Imagen local cargada (lista para guardar)';
                            }
                        };
                        reader.readAsDataURL(file);
                    }
                });
            }

            if (stampUrlInput) {
                stampUrlInput.addEventListener('input', (e) => {
                    const url = e.target.value.trim();
                    if (url && stampPreviewImg && stampPreviewContainer) {
                        stampPreviewImg.src = url;
                        stampPreviewContainer.style.display = 'block';
                        if (stampFileInput) stampFileInput.value = '';
                    } else if (!url && stampPreviewContainer) {
                        stampPreviewContainer.style.display = 'none';
                    }
                });
            }

            if (btnRemoveStamp) {
                btnRemoveStamp.addEventListener('click', () => {
                    if (stampPreviewImg) stampPreviewImg.src = '';
                    if (stampPreviewContainer) stampPreviewContainer.style.display = 'none';
                    if (stampUrlInput) {
                        stampUrlInput.value = '';
                        stampUrlInput.placeholder = 'https://ejemplo.com/sello.png';
                    }
                    if (stampFileInput) stampFileInput.value = '';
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
                meta.textContent = `Hay ${orders} Ã³rdenes y ${sales} ventas registradas.`;
            }
            this.renderSettingsBusinessStatus('El nombre del negocio controla el sidebar, PDFs y mensajes.', 'info');
            this.renderSettingsThemeStatus('El tema visual se guarda y se aplica a la interfaz.', 'info');
            this.renderSettingsInventoryServerStatus('Guarda tu preferencia de inicio automÃ¡tico.', 'info');
            this.renderSettingsStatus('Escribe BORRAR TODO para habilitar la limpieza.', 'info');
            this.updateSettingsClearButtonState();
            await this.loadBackupSettings().catch((e) => {
                this.renderBackupStatus('No se pudo cargar el estado de respaldos: ' + e.message, 'error');
            });
        } catch (e) {
            this.renderSettingsBusinessStatus('No se pudo cargar la configuraciÃ³n del negocio: ' + e.message, 'error');
            this.renderSettingsThemeStatus('No se pudo cargar la configuraciÃ³n del tema: ' + e.message, 'error');
            this.renderSettingsStatus('No se pudo cargar el estado de mantenimiento: ' + e.message, 'error');
            this.renderBackupStatus('No se pudo cargar la configuraciÃ³n de respaldos: ' + e.message, 'error');
        }

        // Cargar UI de Accesibilidad y preferencias visuales
        this.loadAccessibilityUI();

        // Cargar configuraciÃ³n de modo (Solo en Electron)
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
            this.renderSettingsAppModeStatus('No se pudo cargar la configuraciÃ³n del modo: ' + e.message, 'error');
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

        this.renderSettingsAppModeStatus('Guardando configuraciÃ³n y reiniciando...', 'info');

        try {
            await window.api.config.save({
                electron_mode: mode,
                remote_server_url: url
            });
            
            // Reiniciar la app
            if (window.api.app && window.api.app.relaunch) {
                window.api.app.relaunch();
            } else {
                this.renderSettingsAppModeStatus('Guardado. Por favor, reinicia la aplicaciÃ³n manualmente.', 'success');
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
        const stampPreviewImg = document.getElementById('settings-technician-stamp-preview');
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

        let nextStamp = '';
        if (stampPreviewImg && stampPreviewImg.src && stampPreviewImg.src !== window.location.href) {
            nextStamp = stampPreviewImg.src;
        }

        this.renderSettingsBusinessStatus('Guardando identidad del negocio...', 'info');

        try {
            const settings = await window.api.settings.update({ 
                business_name: nextName,
                business_logo: nextLogo,
                technician_stamp: nextStamp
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

    async saveContactInfo() {
        const address = document.getElementById('settings-business-address')?.value.trim() || '';
        const phone = document.getElementById('settings-business-phone')?.value.trim() || '';
        const whatsapp = document.getElementById('settings-business-whatsapp')?.value.trim() || '';
        const email = document.getElementById('settings-business-email')?.value.trim() || '';
        const social = document.getElementById('settings-business-social')?.value.trim() || '';

        const status = document.getElementById('settings-contact-status');
        if (status) { status.textContent = 'Guardando contacto...'; status.className = 'settings-status is-info'; }

        try {
            const settings = await window.api.settings.update({
                business_address: address,
                business_phone: phone,
                business_whatsapp: whatsapp,
                business_email: email,
                business_social: social
            });
            this.currentAppSettings = { ...(this.currentAppSettings || {}), ...(settings || {}) };
            if (status) { status.textContent = 'Contacto guardado correctamente.'; status.className = 'settings-status is-success'; }
        } catch (e) {
            if (status) { status.textContent = 'Error: ' + e.message; status.className = 'settings-status is-error'; }
        }
    },

    async savePdfTexts() {
        const footerMsg = document.getElementById('settings-pdf-footer-msg')?.value.trim() || '';
        const warrantyTerms = document.getElementById('settings-default-warranty')?.value.trim() || '';

        const status = document.getElementById('settings-pdf-texts-status');
        if (status) { status.textContent = 'Guardando textos...'; status.className = 'settings-status is-info'; }

        try {
            const settings = await window.api.settings.update({
                pdf_footer_msg: footerMsg,
                default_warranty_terms: warrantyTerms
            });
            this.currentAppSettings = { ...(this.currentAppSettings || {}), ...(settings || {}) };
            if (status) { status.textContent = 'Textos guardados correctamente.'; status.className = 'settings-status is-success'; }
        } catch (e) {
            if (status) { status.textContent = 'Error: ' + e.message; status.className = 'settings-status is-error'; }
        }
    },

    async loadPrinterOptions() {
        const select = document.getElementById('settings-ticket-printer');
        if (!select || typeof window.api?.printers?.list !== 'function') return;

        const saved = this.currentAppSettings?.ticket_printer || '';
        const printers = await window.api.printers.list();
        select.innerHTML = '<option value="">Impresora predeterminada del sistema</option>';
        (printers || []).forEach((p) => {
            const opt = document.createElement('option');
            opt.value = p.name;
            opt.textContent = p.isDefault ? `${p.displayName || p.name} (Predeterminada)` : (p.displayName || p.name);
            select.appendChild(opt);
        });
        if (saved && !Array.from(select.options).some(o => o.value === saved)) {
            const opt = document.createElement('option');
            opt.value = saved;
            opt.textContent = saved;
            select.appendChild(opt);
        }
        select.value = saved;
    },

    async savePosSettings() {
        const ticketFormat = document.getElementById('settings-ticket-format')?.value || 'a4';
        const ticketPrinter = document.getElementById('settings-ticket-printer')?.value || '';
        const autoPrint = !!document.getElementById('settings-ticket-auto-print')?.checked;
        const silentPrint = !!document.getElementById('settings-ticket-silent-print')?.checked;
        const lockPin = (document.getElementById('settings-pos-lock-pin')?.value || '').trim() || '1234';

        const status = document.getElementById('settings-pos-status');
        if (status) { status.textContent = 'Guardando configuración POS...'; status.className = 'settings-status is-info'; }

        try {
            const settings = await window.api.settings.update({
                ticket_format: ticketFormat,
                ticket_printer: ticketPrinter,
                ticket_auto_print: autoPrint,
                ticket_silent_print: silentPrint,
                pos_lock_pin: lockPin
            });
            this.currentAppSettings = { ...(this.currentAppSettings || {}), ...(settings || {}) };
            if (status) { status.textContent = 'Configuración POS guardada correctamente.'; status.className = 'settings-status is-success'; }
        } catch (e) {
            if (status) { status.textContent = 'Error: ' + e.message; status.className = 'settings-status is-error'; }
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
                meta.textContent = `Hay ${Number(counts.orders || 0)} Ã³rdenes y ${Number(counts.sales || 0)} ventas registradas.`;
            }
            this.updateSettingsClearButtonState();
            await this.loadOrders().catch(() => {});
            await this.loadSales().catch(() => {});
            this.renderSettingsStatus('Limpieza completa. Ventas y Ã³rdenes eliminadas.', 'success');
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
                this.renderSettingsAppServerStatus(`âš  Servidor iniciado. ${info.warning}`, 'warning');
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

    
    // ─── Accesibilidad — Helpers de preferencias ──────────────────────────────

    /**
     * Lee un valor de localStorage con namespace 'flashfix.'
     */
    getPreference(key, defaultVal = null) {
        try {
            const val = localStorage.getItem(`flashfix.${key}`);
            return val !== null ? val : defaultVal;
        } catch (_) { return defaultVal; }
    },

    /**
     * Escribe un valor en localStorage con namespace 'flashfix.'
     */
    setPreference(key, value) {
        try { localStorage.setItem(`flashfix.${key}`, String(value)); } catch (_) {}
    },

    // ─── Escala de texto ──────────────────────────────────────────────────────

    loadTextScale() {
        return this.getPreference('textScale', 'normal');
    },

    applyTextScale(scale) {
        const sizes = { small: '13px', normal: '15px', large: '17px', xl: '19px' };
        document.documentElement.style.fontSize = sizes[scale] || sizes.normal;
    },

    // ─── Radio de bordes ──────────────────────────────────────────────────────

    loadBorderRadius() {
        return this.getPreference('borderRadius', 'normal');
    },

    applyBorderRadius(style) {
        const valid = ['sharp', 'normal', 'rounded'];
        const s = valid.includes(style) ? style : 'normal';
        if (s === 'normal') {
            delete document.documentElement.dataset.borderRadius;
        } else {
            document.documentElement.dataset.borderRadius = s;
        }
    },

    // ─── Reloj 24h ────────────────────────────────────────────────────────────

    loadClock24h() {
        return this.getPreference('clock24h', '0') === '1';
    },

    // ─── Reducir animaciones ──────────────────────────────────────────────────

    loadReducedMotion() {
        const stored = this.getPreference('reducedMotion');
        if (stored !== null) return stored === '1';
        return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    },

    applyReducedMotion(enabled) {
        document.documentElement.dataset.reducedMotion = enabled ? 'true' : 'false';
    },

    // ─── Densidad de la interfaz ──────────────────────────────────────────────

    loadDensity() {
        return this.getPreference('density', 'normal');
    },

    applyDensity(density) {
        document.documentElement.dataset.density = density || 'normal';
    },

    // ─── Zoom de ventana (Electron) ───────────────────────────────────────────

    async applyZoom(factor) {
        try {
            if (window.api?.app?.setZoom) {
                await window.api.app.setZoom(factor);
            }
            const display = document.getElementById('zoom-value-display');
            if (display) display.textContent = Math.round(factor * 100) + '%';
        } catch (_) {}
    },

    async adjustZoom(delta, reset = false) {
        const currentFactor = parseFloat(this.getPreference('zoomFactor', '1.0')) || 1.0;
        let newFactor = reset ? 1.0 : Math.round((currentFactor + delta) * 10) / 10;
        newFactor = Math.max(0.5, Math.min(2.0, newFactor));
        this.setPreference('zoomFactor', String(newFactor));
        await this.applyZoom(newFactor);
    },

    async restoreZoom() {
        const factor = parseFloat(this.getPreference('zoomFactor', '1.0')) || 1.0;
        await this.applyZoom(factor);
    },

    // ─── Pantalla completa al inicio ──────────────────────────────────────────

    async applyStartFullscreen() {
        if (this.getPreference('startFullscreen', '0') === '1' && window.api?.app?.setFullscreen) {
            try { await window.api.app.setFullscreen(true); } catch (_) {}
        }
    },

    // ─── Vista de inicio ──────────────────────────────────────────────────────

    getStartView() {
        const view = this.getPreference('startView', 'sale-form');
        const validViews = ['sale-form', 'overview', 'dashboard', 'sales', 'inventory'];
        return validViews.includes(view) ? view : 'sale-form';
    },

    // ─── Bloqueo automático por inactividad ───────────────────────────────────

    setupAutoLock() {
        if (this._autoLockTimer) {
            clearInterval(this._autoLockTimer);
            this._autoLockTimer = null;
        }
        if (this._autoLockListeners) {
            this._autoLockListeners.forEach(({ event, fn }) => {
                document.removeEventListener(event, fn);
            });
        }

        const minutes = parseInt(this.getPreference('autoLockMinutes', '0'), 10);
        if (!minutes || minutes <= 0) return;

        let lastActivity = Date.now();
        const resetActivity = () => { lastActivity = Date.now(); };
        const events = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll'];
        this._autoLockListeners = events.map(event => {
            document.addEventListener(event, resetActivity, { passive: true });
            return { event, fn: resetActivity };
        });

        const ms = minutes * 60 * 1000;
        this._autoLockTimer = setInterval(() => {
            if (Date.now() - lastActivity >= ms) {
                try { sessionStorage.removeItem('flashfix.authenticated'); } catch (_) {}
                this.showLoginOverlay(true);
            }
        }, 15000);
    },

    // ─── Sonido de confirmación ───────────────────────────────────────────────

    playNotificationSound() {
        if (this.getPreference('notificationSound', '0') !== '1') return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            const volume = Math.min(1, Math.max(0.05, parseFloat(this.getPreference('soundVolume', '0.4')) || 0.4));
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.08);
            gain.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.32);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.35);
        } catch (_) {}
    },

    // ─── Sidebar fija ─────────────────────────────────────────────────────────

    applySidebarLocked(locked) {
        const toggleBtn = document.getElementById('sidebar-toggle');
        if (toggleBtn) toggleBtn.style.display = locked ? 'none' : '';
        if (locked) {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) {
                sidebar.classList.remove('is-collapsed');
                localStorage.setItem('flashfix.sidebarCollapsed', 'false');
            }
        }
    },

    // ─── Atajos / Shortcuts ───────────────────────────────────────────────────

    /**
     * Carga los atajos guardados en localStorage y los aplica al estado de la app.
     */
    loadShortcuts() {
        const DEFAULTS = {
            newOrder:    { ctrl: true, shift: true, alt: false, key: 'O' },
            newSale:     { ctrl: true, shift: true, alt: false, key: 'V' },
            goOverview:  { ctrl: true, shift: true, alt: false, key: 'H' },
            goOrders:    { ctrl: true, shift: true, alt: false, key: 'D' },
            goSales:     { ctrl: true, shift: true, alt: false, key: 'W' },
            goInventory: { ctrl: true, shift: true, alt: false, key: 'I' }
        };
        try {
            const raw = localStorage.getItem('flashfix.shortcuts');
            if (raw) {
                const parsed = JSON.parse(raw);
                this.shortcuts = {
                    newOrder:    { ...DEFAULTS.newOrder,    ...(parsed.newOrder    || {}) },
                    newSale:     { ...DEFAULTS.newSale,     ...(parsed.newSale     || {}) },
                    goOverview:  { ...DEFAULTS.goOverview,  ...(parsed.goOverview  || {}) },
                    goOrders:    { ...DEFAULTS.goOrders,    ...(parsed.goOrders    || {}) },
                    goSales:     { ...DEFAULTS.goSales,     ...(parsed.goSales     || {}) },
                    goInventory: { ...DEFAULTS.goInventory, ...(parsed.goInventory || {}) }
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
     */
    setupGlobalShortcuts() {
        if (this._globalShortcutHandler) {
            document.removeEventListener('keydown', this._globalShortcutHandler);
        }

        this._globalShortcutHandler = (event) => {
            const loginOverlay = document.getElementById('login-overlay');
            if (loginOverlay && !loginOverlay.classList.contains('is-hidden')) return;
            if (this.isPinLockOpen?.()) return;

            if (event.key === 'F11' && !event.ctrlKey && !event.altKey && !event.metaKey) {
                event.preventDefault();
                this.toggleFullscreen?.();
                return;
            }

            if (event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey && event.key.toLowerCase() === 'l') {
                event.preventDefault();
                this.lockPosScreen?.();
                return;
            }

            const navTo = (view) => {
                event.preventDefault();
                if (typeof this.closeActivePosModal === 'function') {
                    this.closeActivePosModal();
                }
                this.showView(view);
            };

            // Teclas de función globales estilo eleventa (F1 - F9)
            if (!event.ctrlKey && !event.altKey && !event.metaKey) {
                const fMap = {
                    F1: 'sale-form',
                    F2: 'dashboard',
                    F3: 'inventory',
                    F4: 'sales',
                    F5: 'quotations',
                    F6: 'order-form',
                    F7: 'overview',
                    F8: 'reports',
                    F9: 'settings'
                };
                if (fMap[event.key]) {
                    if (event.key === 'F6') {
                        const formOrderId = document.getElementById('form-order-id');
                        if (formOrderId) formOrderId.value = '';
                        const orderForm = document.getElementById('order-form');
                        if (orderForm) orderForm.reset();
                    }
                    navTo(fMap[event.key]);
                    return;
                }
            }

            // Atajos rápidos dentro de Caja (sale-form)
            const isPosActive = document.getElementById('view-sale-form')?.classList.contains('active');
            if (isPosActive) {
                if (event.key === 'Escape' && typeof this.closeActivePosModal === 'function' && this.closeActivePosModal()) {
                    event.preventDefault();
                    return;
                }
                if (event.key === 'F10' && !event.ctrlKey && !event.altKey) {
                    event.preventDefault();
                    this.openPosSearchModal?.();
                    return;
                }
                if ((event.key === 'Insert' && !event.ctrlKey && !event.altKey) || (event.ctrlKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'b')) {
                    event.preventDefault();
                    this.openPosCommonModal?.(false);
                    return;
                }
                if (event.altKey && !event.ctrlKey && !event.shiftKey) {
                    const altKey = event.key.toLowerCase();
                    if (altKey === 'v') {
                        event.preventDefault();
                        this.openPriceCheckModal?.();
                        return;
                    }
                    if (altKey === 'o') {
                        event.preventDefault();
                        this.openPosOrderChargeModal?.();
                        return;
                    }
                    if (altKey === 'm') {
                        event.preventDefault();
                        this.openPosShiftModal?.();
                        return;
                    }
                    if (altKey === 'd') {
                        event.preventDefault();
                        this.openPosReturnModal?.();
                        return;
                    }
                }
                if (event.ctrlKey && event.shiftKey && !event.altKey && event.key.toLowerCase() === 'p') {
                    event.preventDefault();
                    this.reprintLastSale?.();
                    return;
                }
                if ((event.key === 'F12' && !event.ctrlKey && !event.altKey) || (event.ctrlKey && event.key === 'Enter')) {
                    event.preventDefault();
                    if (!document.getElementById('pos-checkout-modal')?.hidden) {
                        this.completeSale?.({ printMode: 'auto' });
                    } else {
                        this.openCheckoutModal?.();
                    }
                    return;
                }
                if (event.ctrlKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'p') {
                    if (!document.getElementById('pos-checkout-modal')?.hidden) {
                        event.preventDefault();
                        this.completeSale?.({ printMode: 'pdf' });
                        return;
                    }
                }
                if (event.ctrlKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 't') {
                    event.preventDefault();
                    this.createPosTicket?.();
                    return;
                }
            }

            // Ignorar atajos restantes si el foco está en un input / textarea / select
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

            if (isPosActive && typeof this.isAnyPosModalOpen === 'function' && !this.isAnyPosModalOpen()) {
                if (typeof this.handlePosGridShortcutKey === 'function' && this.handlePosGridShortcutKey(event)) {
                    return;
                }
            }

            const match = (sc) =>
                !!sc.key &&
                event.key.toUpperCase() === sc.key.toUpperCase() &&
                !!event.ctrlKey  === !!sc.ctrl &&
                !!event.shiftKey === !!sc.shift &&
                !!event.altKey   === !!sc.alt;

            if (match(this.shortcuts.newOrder)) {
                event.preventDefault();
                const formOrderId = document.getElementById('form-order-id');
                if (formOrderId) formOrderId.value = '';
                const orderForm = document.getElementById('order-form');
                if (orderForm) orderForm.reset();
                this.showView('order-form');
            } else if (match(this.shortcuts.newSale)) {
                navTo('sale-form');
            } else if (match(this.shortcuts.goOverview)) {
                navTo('overview');
            } else if (match(this.shortcuts.goOrders)) {
                navTo('dashboard');
            } else if (match(this.shortcuts.goSales)) {
                navTo('sales');
            } else if (match(this.shortcuts.goInventory)) {
                navTo('inventory');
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
     * Rellena todos los controles de la sección Accesibilidad con los valores actuales
     * y registra los event listeners (una sola vez).
     */
    loadAccessibilityUI() {
        this.loadShortcuts();

        // Prevenir duplicación de listeners al abrir Ajustes varias veces
        if (this._a11yUiBound) {
            // Solo actualizar estados visuales, no re-añadir listeners
            this._a11yRefreshUI();
            return;
        }
        this._a11yUiBound = true;

        // ── Render shortcut rows ──────────────────────────────────────────────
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

        renderRow('new-order',    this.shortcuts.newOrder);
        renderRow('new-sale',     this.shortcuts.newSale);
        renderRow('go-overview',  this.shortcuts.goOverview);
        renderRow('go-orders',    this.shortcuts.goOrders);
        renderRow('go-sales',     this.shortcuts.goSales);
        renderRow('go-inventory', this.shortcuts.goInventory);

        // Live preview for shortcut key inputs
        const liveShortcutPreview = (id) => {
            const ctrlCb  = document.getElementById(`sc-${id}-ctrl`);
            const shiftCb = document.getElementById(`sc-${id}-shift`);
            const altCb   = document.getElementById(`sc-${id}-alt`);
            const keyIn   = document.getElementById(`sc-${id}-key`);
            const preview = document.getElementById(`sc-${id}-preview`);
            if (!preview || !keyIn) return;
            const sc = {
                ctrl:  ctrlCb  ? ctrlCb.checked  : false,
                shift: shiftCb ? shiftCb.checked : false,
                alt:   altCb   ? altCb.checked   : false,
                key:   keyIn.value.trim().toUpperCase() || ''
            };
            preview.textContent = this.formatShortcut(sc);
        };

        const scIds = ['new-order', 'new-sale', 'go-overview', 'go-orders', 'go-sales', 'go-inventory'];
        scIds.forEach(id => {
            ['ctrl', 'shift', 'alt'].forEach(mod => {
                document.getElementById(`sc-${id}-${mod}`)?.addEventListener('change', () => liveShortcutPreview(id));
            });
            document.getElementById(`sc-${id}-key`)?.addEventListener('input', (e) => {
                e.target.value = e.target.value.slice(-1).toUpperCase();
                liveShortcutPreview(id);
            });
        });

        // ── Tipografía ────────────────────────────────────────────────────────
        const textScale = this.loadTextScale();
        document.querySelectorAll('#text-scale-group .a11y-pill').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.scale === textScale);
        });
        document.querySelectorAll('#text-scale-group .a11y-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                const scale = btn.dataset.scale;
                this.setPreference('textScale', scale);
                this.applyTextScale(scale);
                document.querySelectorAll('#text-scale-group .a11y-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        const borderRadius = this.loadBorderRadius();
        document.querySelectorAll('#border-radius-group .a11y-pill').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.radius === borderRadius);
        });
        document.querySelectorAll('#border-radius-group .a11y-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                const radius = btn.dataset.radius;
                this.setPreference('borderRadius', radius);
                this.applyBorderRadius(radius);
                document.querySelectorAll('#border-radius-group .a11y-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        const clock24El = document.getElementById('pref-clock24h');
        if (clock24El) {
            clock24El.checked = this.loadClock24h();
            clock24El.addEventListener('change', (e) => {
                this.setPreference('clock24h', e.target.checked ? '1' : '0');
                this.updateClock();
            });
        }

        // ── Comportamiento visual ─────────────────────────────────────────────
        const reducedMotionEl = document.getElementById('pref-reduced-motion');
        if (reducedMotionEl) {
            reducedMotionEl.checked = this.loadReducedMotion();
            reducedMotionEl.addEventListener('change', (e) => {
                this.setPreference('reducedMotion', e.target.checked ? '1' : '0');
                this.applyReducedMotion(e.target.checked);
            });
        }

        const density = this.loadDensity();
        document.querySelectorAll('#density-group .a11y-pill').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.density === density);
        });
        document.querySelectorAll('#density-group .a11y-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                const d = btn.dataset.density;
                this.setPreference('density', d);
                this.applyDensity(d);
                document.querySelectorAll('#density-group .a11y-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // ── Ventana ───────────────────────────────────────────────────────────
        const zoomFactor = parseFloat(this.getPreference('zoomFactor', '1.0')) || 1.0;
        const zoomDisplay = document.getElementById('zoom-value-display');
        if (zoomDisplay) zoomDisplay.textContent = Math.round(zoomFactor * 100) + '%';

        document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.adjustZoom(-0.1));
        document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.adjustZoom(0.1));
        document.getElementById('btn-zoom-reset')?.addEventListener('click', () => this.adjustZoom(0, true));

        const fullscreenEl = document.getElementById('pref-start-fullscreen');
        if (fullscreenEl) {
            fullscreenEl.checked = this.getPreference('startFullscreen', '0') === '1';
            fullscreenEl.addEventListener('change', (e) => {
                this.setPreference('startFullscreen', e.target.checked ? '1' : '0');
            });
        }

        // ── Sesión ────────────────────────────────────────────────────────────
        const startViewEl = document.getElementById('pref-start-view');
        if (startViewEl) {
            startViewEl.value = this.getStartView();
            startViewEl.addEventListener('change', (e) => {
                this.setPreference('startView', e.target.value);
            });
        }

        const autoLockEl = document.getElementById('pref-auto-lock');
        if (autoLockEl) {
            autoLockEl.value = this.getPreference('autoLockMinutes', '0');
            autoLockEl.addEventListener('change', (e) => {
                this.setPreference('autoLockMinutes', e.target.value);
                this.setupAutoLock();
            });
        }

        // ── Extras ────────────────────────────────────────────────────────────
        const soundEl = document.getElementById('pref-notification-sound');
        const soundVolumeGroup = document.getElementById('pref-sound-volume-group');
        const soundEnabled = this.getPreference('notificationSound', '0') === '1';
        if (soundEl) {
            soundEl.checked = soundEnabled;
            if (soundVolumeGroup) soundVolumeGroup.style.display = soundEnabled ? '' : 'none';
            soundEl.addEventListener('change', (e) => {
                this.setPreference('notificationSound', e.target.checked ? '1' : '0');
                if (soundVolumeGroup) soundVolumeGroup.style.display = e.target.checked ? '' : 'none';
                if (e.target.checked) this.playNotificationSound();
            });
        }

        const soundVolEl = document.getElementById('pref-sound-volume');
        if (soundVolEl) {
            const storedVol = parseFloat(this.getPreference('soundVolume', '0.4')) || 0.4;
            soundVolEl.value = Math.round(storedVol * 10);
            soundVolEl.addEventListener('input', (e) => {
                const vol = parseInt(e.target.value, 10) / 10;
                this.setPreference('soundVolume', vol.toString());
            });
            soundVolEl.addEventListener('change', () => this.playNotificationSound());
        }

        const compactCurrencyEl = document.getElementById('pref-compact-currency');
        if (compactCurrencyEl) {
            compactCurrencyEl.checked = this.getPreference('compactCurrency', '0') === '1';
            compactCurrencyEl.addEventListener('change', (e) => {
                this.setPreference('compactCurrency', e.target.checked ? '1' : '0');
                // Recargar dashboard si está activo
                if (document.getElementById('view-overview')?.classList.contains('active')) {
                    this.loadDashboardStats().catch(() => {});
                }
            });
        }

        const sidebarLockedEl = document.getElementById('pref-sidebar-locked');
        if (sidebarLockedEl) {
            sidebarLockedEl.checked = this.getPreference('sidebarLocked', '0') === '1';
            sidebarLockedEl.addEventListener('change', (e) => {
                this.setPreference('sidebarLocked', e.target.checked ? '1' : '0');
                this.applySidebarLocked(e.target.checked);
            });
        }

        // Método para re-sincronizar UI sin re-añadir listeners
        this._a11yRefreshUI = () => {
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
            renderRow('new-order',    this.shortcuts.newOrder);
            renderRow('new-sale',     this.shortcuts.newSale);
            renderRow('go-overview',  this.shortcuts.goOverview);
            renderRow('go-orders',    this.shortcuts.goOrders);
            renderRow('go-sales',     this.shortcuts.goSales);
            renderRow('go-inventory', this.shortcuts.goInventory);

            const textScale = this.loadTextScale();
            document.querySelectorAll('#text-scale-group .a11y-pill').forEach(b => {
                b.classList.toggle('active', b.dataset.scale === textScale);
            });
            const borderRadius = this.loadBorderRadius();
            document.querySelectorAll('#border-radius-group .a11y-pill').forEach(b => {
                b.classList.toggle('active', b.dataset.radius === borderRadius);
            });
            const density = this.loadDensity();
            document.querySelectorAll('#density-group .a11y-pill').forEach(b => {
                b.classList.toggle('active', b.dataset.density === density);
            });

            const clock24El = document.getElementById('pref-clock24h');
            if (clock24El) clock24El.checked = this.loadClock24h();
            const reducedMotionEl = document.getElementById('pref-reduced-motion');
            if (reducedMotionEl) reducedMotionEl.checked = this.loadReducedMotion();
            const zoomFactor = parseFloat(this.getPreference('zoomFactor', '1.0')) || 1.0;
            const zoomDisplay = document.getElementById('zoom-value-display');
            if (zoomDisplay) zoomDisplay.textContent = Math.round(zoomFactor * 100) + '%';
            const fullscreenEl = document.getElementById('pref-start-fullscreen');
            if (fullscreenEl) fullscreenEl.checked = this.getPreference('startFullscreen', '0') === '1';
            const startViewEl = document.getElementById('pref-start-view');
            if (startViewEl) startViewEl.value = this.getStartView();
            const autoLockEl = document.getElementById('pref-auto-lock');
            if (autoLockEl) autoLockEl.value = this.getPreference('autoLockMinutes', '0');
            const soundEl = document.getElementById('pref-notification-sound');
            const soundVolumeGroup = document.getElementById('pref-sound-volume-group');
            if (soundEl) {
                const soundEnabled = this.getPreference('notificationSound', '0') === '1';
                soundEl.checked = soundEnabled;
                if (soundVolumeGroup) soundVolumeGroup.style.display = soundEnabled ? '' : 'none';
            }
            const soundVolEl = document.getElementById('pref-sound-volume');
            if (soundVolEl) {
                const storedVol = parseFloat(this.getPreference('soundVolume', '0.4')) || 0.4;
                soundVolEl.value = Math.round(storedVol * 10);
            }
            const compactCurrencyEl = document.getElementById('pref-compact-currency');
            if (compactCurrencyEl) compactCurrencyEl.checked = this.getPreference('compactCurrency', '0') === '1';
            const sidebarLockedEl = document.getElementById('pref-sidebar-locked');
            if (sidebarLockedEl) sidebarLockedEl.checked = this.getPreference('sidebarLocked', '0') === '1';
        };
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

        const newOrder    = readRow('new-order');
        const newSale     = readRow('new-sale');
        const goOverview  = readRow('go-overview');
        const goOrders    = readRow('go-orders');
        const goSales     = readRow('go-sales');
        const goInventory = readRow('go-inventory');

        const statusEl = document.getElementById('accessibility-status');
        const show = (msg, ok) => {
            if (!statusEl) return;
            statusEl.innerHTML = `<span class="${ok ? 'status-success' : 'status-error'}"><i class="fa-solid fa-${ok ? 'check' : 'triangle-exclamation'}"></i> ${msg}</span>`;
            setTimeout(() => { if (statusEl) statusEl.innerHTML = ''; }, 4000);
        };

        const allRows = [newOrder, newSale, goOverview, goOrders, goSales, goInventory];
        if (allRows.some(r => !r.key)) {
            show('Cada atajo debe tener al menos una tecla asignada.', false);
            return;
        }

        this.shortcuts = { newOrder, newSale, goOverview, goOrders, goSales, goInventory };
        this.saveShortcuts();
        this.setupGlobalShortcuts();

        show('Atajos actualizados correctamente.', true);
    },

    /**
     * Restaura los atajos predeterminados.
     */
    resetAccessibilitySettings() {
        this.shortcuts = {
            newOrder:    { ctrl: true, shift: true, alt: false, key: 'O' },
            newSale:     { ctrl: true, shift: true, alt: false, key: 'V' },
            goOverview:  { ctrl: true, shift: true, alt: false, key: 'H' },
            goOrders:    { ctrl: true, shift: true, alt: false, key: 'D' },
            goSales:     { ctrl: true, shift: true, alt: false, key: 'W' },
            goInventory: { ctrl: true, shift: true, alt: false, key: 'I' }
        };
        this.saveShortcuts();
        this.setupGlobalShortcuts();
        this.loadAccessibilityUI();

        const statusEl = document.getElementById('accessibility-status');
        if (statusEl) {
            statusEl.innerHTML = `<span class="status-success"><i class="fa-solid fa-check"></i> Atajos restablecidos a los valores predeterminados.</span>`;
            setTimeout(() => { statusEl.innerHTML = ''; }, 4000);
        }
    }

};
