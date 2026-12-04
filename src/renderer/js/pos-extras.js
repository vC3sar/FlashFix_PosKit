export const posExtraMethods = {
    posCustomersCache: [],
    posPriceCheckProduct: null,
    posActiveShiftSummary: null,
    posReturnSale: null,
    posOrdersCache: [],
    posSelectedCustomerForEdit: null,
    _posExtrasInitialized: false,

    initPosExtras() {
        if (this._posExtrasInitialized) return;
        this._posExtrasInitialized = true;

        this.bindPosExtraEvents();
        this.refreshShiftBadge().catch(() => {});
        this.loadCustomersCache().catch(() => {});
        setTimeout(() => this.broadcastCustomerDisplay('cart'), 600);
    },

    bindPosExtraEvents() {
        document.getElementById('btn-pos-shift-status')?.addEventListener('click', () => this.openPosShiftModal());
        document.getElementById('btn-pos-open-shift')?.addEventListener('click', () => this.openPosShiftModal());
        document.getElementById('btn-pos-customer-display')?.addEventListener('click', () => this.openCustomerDisplay());
        document.getElementById('btn-pos-lock-screen')?.addEventListener('click', () => this.lockPosScreen());
        document.getElementById('btn-toggle-fullscreen')?.addEventListener('click', () => this.toggleFullscreen());

        document.addEventListener('fullscreenchange', () => this.updateFullscreenButtonIcon());

        // PIN Lock Overlay
        const pinInput = document.getElementById('pos-pin-input');
        document.querySelectorAll('#pos-pin-keypad button').forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.pinKey;
                if (!pinInput) return;
                if (key === 'clear') {
                    pinInput.value = pinInput.value.slice(0, -1);
                } else if (key === 'enter') {
                    this.unlockPosScreen();
                } else if (key) {
                    pinInput.value += key;
                }
                pinInput.focus();
            });
        });
        pinInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.unlockPosScreen();
            }
        });
        document.getElementById('btn-pos-pin-full-login')?.addEventListener('click', () => {
            const overlay = document.getElementById('pos-pin-lock-overlay');
            if (overlay) overlay.hidden = true;
            try { sessionStorage.removeItem('flashfix.authenticated'); } catch (_) {}
            this.showLoginOverlay?.(true);
        });

        // Entry bar extra buttons
        document.getElementById('btn-pos-price-check')?.addEventListener('click', () => this.openPriceCheckModal());
        document.getElementById('btn-pos-open-orders')?.addEventListener('click', () => this.openPosOrderChargeModal());
        document.getElementById('btn-pos-open-returns')?.addEventListener('click', () => this.openPosReturnModal());
        document.getElementById('btn-pos-open-customers')?.addEventListener('click', () => this.openPosCustomersModal());
        document.getElementById('btn-credit-manage-customers')?.addEventListener('click', () => this.openPosCustomersModal());
        document.getElementById('btn-pos-reprint-last')?.addEventListener('click', () => this.reprintLastSale?.());

        // Close modal attributes for new modals
        document.querySelectorAll('[data-close-pos-modal]').forEach(el => {
            const target = el.getAttribute('data-close-pos-modal');
            if (['price-check', 'shift', 'return', 'order-charge', 'customers'].includes(target)) {
                el.addEventListener('click', () => this.closeExtraPosModal(target));
            }
        });

        // Price check modal
        const pcInput = document.getElementById('pos-price-check-input');
        pcInput?.addEventListener('input', () => this.searchPriceCheck(pcInput.value));
        pcInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && this.posPriceCheckProduct) {
                e.preventDefault();
                this.addProductDirectlyToCart(this.posPriceCheckProduct, 1);
                this.closeExtraPosModal('price-check');
            }
        });
        document.getElementById('btn-price-check-add')?.addEventListener('click', () => {
            if (!this.posPriceCheckProduct) return;
            this.addProductDirectlyToCart(this.posPriceCheckProduct, 1);
            this.closeExtraPosModal('price-check');
        });

        // Cash Shift modal
        document.getElementById('btn-shift-open')?.addEventListener('click', () => this.openNewCashShift());
        document.getElementById('btn-shift-movement')?.addEventListener('click', () => this.submitCashMovement());
        document.getElementById('btn-shift-close')?.addEventListener('click', () => this.closeCurrentCashShift());
        document.getElementById('btn-shift-cut-pdf')?.addEventListener('click', () => this.printShiftCutPdf());

        document.querySelectorAll('#pos-shift-modal [data-denom]').forEach(inp => {
            inp.addEventListener('input', () => this.recalculateDenomCash());
        });
        document.getElementById('pos-shift-counted-cash')?.addEventListener('input', () => this.updateShiftDifferenceDisplay());

        // Returns modal
        document.getElementById('btn-pos-return-lookup')?.addEventListener('click', () => this.lookupReturnSale());
        document.getElementById('pos-return-folio-input')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.lookupReturnSale();
            }
        });
        document.getElementById('btn-pos-return-submit')?.addEventListener('click', () => this.submitSaleReturn());

        // Order Charge modal
        document.getElementById('pos-order-search-input')?.addEventListener('input', (e) => {
            this.renderPosOrderChargeList(e.target.value);
        });

        // Customers modal
        document.getElementById('pos-customers-search')?.addEventListener('input', () => this.renderCustomersTable());
        document.getElementById('pos-customers-only-debt')?.addEventListener('change', () => this.renderCustomersTable());
        document.getElementById('btn-pc-new')?.addEventListener('click', () => this.resetCustomerModalForm());
        document.getElementById('btn-pc-save')?.addEventListener('click', () => this.saveCustomerFromModal());
        document.getElementById('btn-pc-add-payment')?.addEventListener('click', () => this.applyCustomerPayment());

        // Credit select & optional customer autocomplete in checkout
        document.getElementById('pos-credit-customer-select')?.addEventListener('change', (e) => {
            this.onCreditCustomerSelected(e.target.value);
        });
        document.getElementById('pos-credit-advance')?.addEventListener('input', () => {
            this.updateCreditPreview();
        });

        const saleCustomerInput = document.getElementById('sale-customer-name');
        const customerAcList = document.getElementById('pos-customer-autocomplete');
        if (saleCustomerInput && customerAcList) {
            saleCustomerInput.addEventListener('input', () => {
                const hid = document.getElementById('sale-customer-id');
                if (hid) hid.value = '';
                this.renderCustomerAutocomplete(saleCustomerInput.value);
            });
            document.addEventListener('click', (e) => {
                if (e.target !== saleCustomerInput && !customerAcList.contains(e.target)) {
                    customerAcList.hidden = true;
                }
            });
        }
    },

    playPosSound(kind = 'scan') {
        try {
            if (this.getPreference && this.getPreference('notificationSound') === '0') return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const vol = Math.min(0.6, Math.max(0.05, parseFloat(this.getPreference?.('soundVolume', '0.35')) || 0.35));

            const tone = (freq, startOffset, duration, type = 'sine') => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
                gain.gain.setValueAtTime(vol * 0.4, ctx.currentTime + startOffset);
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + startOffset);
                osc.stop(ctx.currentTime + startOffset + duration + 0.02);
            };

            if (kind === 'scan') {
                tone(1280, 0, 0.07, 'triangle');
            } else if (kind === 'error') {
                tone(260, 0, 0.11, 'sawtooth');
                tone(200, 0.12, 0.14, 'sawtooth');
            } else if (kind === 'sale') {
                tone(880, 0, 0.08, 'sine');
                tone(1320, 0.08, 0.18, 'sine');
            }
        } catch (_) {}
    },

    async toggleFullscreen() {
        try {
            let isFs = false;
            if (window.api?.app?.toggleFullscreen) {
                isFs = await window.api.app.toggleFullscreen();
            } else if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
                isFs = true;
            } else {
                await document.exitFullscreen();
                isFs = false;
            }
            this.updateFullscreenButtonIcon(isFs);
        } catch (_) {}
    },

    async updateFullscreenButtonIcon(forcedState) {
        const btn = document.getElementById('btn-toggle-fullscreen');
        if (!btn) return;
        let isFs = typeof forcedState === 'boolean' ? forcedState : Boolean(document.fullscreenElement);
        if (typeof forcedState !== 'boolean' && window.api?.app?.isFullscreen) {
            try { isFs = await window.api.app.isFullscreen(); } catch (_) {}
        }
        const icon = btn.querySelector('i');
        if (icon) {
            icon.className = isFs ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
        }
        btn.title = isFs ? 'Salir de pantalla completa (F11)' : 'Pantalla completa (F11)';
    },

    isPinLockOpen() {
        const overlay = document.getElementById('pos-pin-lock-overlay');
        return Boolean(overlay && !overlay.hidden);
    },

    lockPosScreen() {
        const overlay = document.getElementById('pos-pin-lock-overlay');
        const input = document.getElementById('pos-pin-input');
        const err = document.getElementById('pos-pin-error');
        if (!overlay) return;
        if (input) input.value = '';
        if (err) err.hidden = true;
        overlay.hidden = false;
        requestAnimationFrame(() => input?.focus());
    },

    unlockPosScreen() {
        const overlay = document.getElementById('pos-pin-lock-overlay');
        const input = document.getElementById('pos-pin-input');
        const err = document.getElementById('pos-pin-error');
        if (!overlay || !input) return;

        const expectedPin = String(this.currentAppSettings?.pos_lock_pin || '1234').trim() || '1234';
        if (input.value.trim() === expectedPin) {
            overlay.hidden = true;
            if (err) err.hidden = true;
            input.value = '';
            this.focusPosEntry?.();
        } else {
            this.playPosSound('error');
            if (err) err.hidden = false;
            input.select();
        }
    },

    getPosTerminalInfo() {
        const idKey = 'flashfix.pos.terminalId';
        const nameKey = 'flashfix.pos.terminalName';
        let id = '';
        let name = '';
        try {
            id = localStorage.getItem(idKey) || '';
            if (!id) {
                id = 'pc-' + Math.random().toString(36).slice(2, 6);
                localStorage.setItem(idKey, id);
            }
            name = localStorage.getItem(nameKey) || '';
            if (!name) {
                name = 'Caja Principal';
                localStorage.setItem(nameKey, name);
            }
        } catch (_) {
            id = id || 'pc-main';
            name = name || 'Caja Principal';
        }
        return { id, name };
    },

    setPosTerminalName(name) {
        const clean = String(name || '').trim().slice(0, 60) || 'Caja Principal';
        try {
            localStorage.setItem('flashfix.pos.terminalName', clean);
        } catch (_) {}
        this.broadcastCustomerDisplay('cart');
        return clean;
    },

    ensureCustomerDisplayModal() {
        let modal = document.getElementById('pos-customer-display-modal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'pos-customer-display-modal';
        modal.className = 'pos-modal';
        modal.hidden = true;
        modal.innerHTML = `
            <div class="pos-modal-backdrop" data-close-pos-modal="customer-display"></div>
            <div class="pos-modal-dialog" role="dialog" aria-modal="true" style="max-width: 480px;">
                <div class="pos-modal-header">
                    <h3><i class="fa-solid fa-tv" style="color: var(--primary-color);"></i> Pantalla de Cliente (Esta PC)</h3>
                    <button type="button" class="btn btn-icon btn-secondary" data-close-pos-modal="customer-display" aria-label="Cerrar">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div style="display: flex; flex-direction: column; gap: 14px; padding: 4px 0;">
                    <div>
                        <label for="pos-cd-terminal-name" style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">Nombre de esta Caja / PC</label>
                        <div style="display: flex; gap: 8px;">
                            <input type="text" id="pos-cd-terminal-name" class="date-input" maxlength="60" placeholder="Ej. Caja Principal" style="flex: 1;">
                            <button type="button" class="btn btn-secondary" id="btn-cd-save-name"><i class="fa-solid fa-check"></i> Guardar</button>
                        </div>
                    </div>
                    <div id="pos-cd-qr-wrap" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 16px; border-radius: 14px; background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%); min-height: 190px; border: 1px solid var(--border-color); box-shadow: inset 0 1px 0 rgba(255,255,255,0.8);">
                        <span style="color: #64748b; font-size: 0.85rem;">Generando código QR...</span>
                    </div>
                    <p style="margin: -6px 0 0; text-align: center; font-size: 0.78rem; color: var(--text-muted);">
                        <i class="fa-solid fa-qrcode"></i> Escanea con tu tablet o celular para vincularlo directo a esta PC
                    </p>
                    <div>
                        <label for="pos-cd-url-input" style="display: block; font-size: 0.8rem; font-weight: 700; margin-bottom: 6px;">Enlace directo para tablet, celular u otro monitor</label>
                        <div style="display: flex; gap: 8px;">
                            <input type="text" id="pos-cd-url-input" class="date-input" readonly style="flex: 1; font-size: 0.82rem;">
                            <button type="button" class="btn btn-secondary" id="btn-cd-copy-url" title="Copiar enlace"><i class="fa-solid fa-copy"></i> Copiar</button>
                        </div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 4px;">
                        <span id="pos-cd-status" style="font-size: 0.8rem; color: var(--text-muted);"></span>
                        <button type="button" class="btn btn-primary" id="btn-cd-open-window"><i class="fa-solid fa-up-right-from-square"></i> Abrir en esta PC</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.querySelectorAll('[data-close-pos-modal="customer-display"]').forEach(el => {
            el.addEventListener('click', () => this.closeExtraPosModal('customer-display'));
        });

        modal.querySelector('#btn-cd-save-name')?.addEventListener('click', () => {
            const nameInp = document.getElementById('pos-cd-terminal-name');
            const saved = this.setPosTerminalName(nameInp?.value);
            if (nameInp) nameInp.value = saved;
            const st = document.getElementById('pos-cd-status');
            if (st) st.textContent = `Nombre guardado: ${saved}`;
        });

        modal.querySelector('#btn-cd-copy-url')?.addEventListener('click', async () => {
            const urlInp = document.getElementById('pos-cd-url-input');
            const st = document.getElementById('pos-cd-status');
            if (!urlInp?.value) return;
            try {
                await navigator.clipboard.writeText(urlInp.value);
                if (st) st.textContent = 'Enlace copiado al portapapeles.';
            } catch (_) {
                urlInp.select();
                document.execCommand('copy');
                if (st) st.textContent = 'Enlace copiado.';
            }
        });

        modal.querySelector('#btn-cd-open-window')?.addEventListener('click', () => {
            const urlInp = document.getElementById('pos-cd-url-input');
            if (urlInp?.value) {
                window.open(urlInp.value, '_blank', 'width=1024,height=680');
            }
        });

        return modal;
    },

    async openCustomerDisplay() {
        try {
            let status = await window.api?.appServer?.getStatus?.();
            if (status && !status.active && window.api?.appServer?.start) {
                if (!confirm('El App HTTP Server está detenido. ¿Deseas iniciarlo ahora para abrir la Pantalla de Cliente?')) {
                    return;
                }
                status = await window.api.appServer.start();
            }
            const baseUrl = String(status?.baseUrl || location.origin).replace(/\/$/, '');
            const term = this.getPosTerminalInfo();
            const url = `${baseUrl}/customer-display?terminal=${encodeURIComponent(term.id)}`;

            this.broadcastCustomerDisplay('cart');

            const modal = this.ensureCustomerDisplayModal();
            const nameInp = document.getElementById('pos-cd-terminal-name');
            const urlInp = document.getElementById('pos-cd-url-input');
            const qrWrap = document.getElementById('pos-cd-qr-wrap');
            const st = document.getElementById('pos-cd-status');

            if (nameInp) nameInp.value = term.name;
            if (urlInp) urlInp.value = url;
            if (st) st.textContent = `ID: ${term.id}`;
            if (qrWrap) {
                qrWrap.innerHTML = '<span style="color: #64748b; font-size: 0.85rem;">Generando código QR...</span>';
            }
            modal.hidden = false;

            if (typeof window.api?.qr?.generateGeneric === 'function' && qrWrap) {
                try {
                    const dataUrl = await window.api.qr.generateGeneric(url);
                    qrWrap.innerHTML = dataUrl
                        ? `<img src="${dataUrl}" alt="QR Pantalla Cliente" style="width: 165px; height: 165px; display: block;">`
                        : '<span style="color: #64748b; font-size: 0.85rem;">Escanea o copia el enlace de abajo.</span>';
                } catch (_) {
                    qrWrap.innerHTML = '<span style="color: #64748b; font-size: 0.85rem;">Copia el enlace de abajo en el otro dispositivo.</span>';
                }
            }
        } catch (err) {
            alert('No se pudo abrir la pantalla de cliente: ' + err.message);
        }
    },

    broadcastCustomerDisplay(mode = 'cart', extra = {}) {
        if (!window.api?.posDisplay?.update) return;
        try {
            const term = this.getPosTerminalInfo();
            const ticket = this.getActiveTicket ? this.getActiveTicket() : { items: [] };
            const items = (ticket.items || []).map(it => ({
                description: it.description,
                quantity: it.quantity,
                unit_price: it.unit_price,
                discount: Number(it.discount) || 0,
                is_wholesale: Boolean(it.is_wholesale),
                line_total: it.line_total
            }));
            const count = items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
            const payload = {
                terminal_id: term.id,
                terminal_name: term.name,
                mode,
                items,
                count: Math.round(count * 1000) / 1000,
                subtotal: this.getSaleSubtotal ? this.getSaleSubtotal() : 0,
                discount: this.getSaleDiscount ? this.getSaleDiscount() : 0,
                total: this.getSaleTotal ? this.getSaleTotal() : 0,
                ...extra
            };
            window.api.posDisplay.update(payload).catch(() => {});
        } catch (_) {}
    },

    closeExtraPosModal(target) {
        const map = {
            'price-check': 'pos-price-check-modal',
            'shift': 'pos-shift-modal',
            'return': 'pos-return-modal',
            'order-charge': 'pos-order-charge-modal',
            'customers': 'pos-customers-modal',
            'customer-display': 'pos-customer-display-modal'
        };
        const id = map[target];
        const modal = id ? document.getElementById(id) : null;
        if (modal) modal.hidden = true;
        this.focusPosEntry?.();
    },

    // ─── 1. Verificador de Precios (Alt+V) ────────────────────────────────────
    async openPriceCheckModal() {
        const modal = document.getElementById('pos-price-check-modal');
        const input = document.getElementById('pos-price-check-input');
        const resultEl = document.getElementById('pos-price-check-result');
        const addBtn = document.getElementById('btn-price-check-add');
        if (!modal || !input) return;

        if (!this.posInventoryCache.length && this.loadPosInventoryCache) {
            await this.loadPosInventoryCache();
        }
        this.posPriceCheckProduct = null;
        input.value = '';
        if (addBtn) addBtn.disabled = true;
        if (resultEl) {
            resultEl.innerHTML = '<p style="color: var(--text-muted); text-align: center; margin: 12px 0;">Escanea o busca un producto para consultar precio, mayoreo, stock y ubicación.</p>';
        }
        modal.hidden = false;
        requestAnimationFrame(() => input.focus());
    },

    async searchPriceCheck(query) {
        const resultEl = document.getElementById('pos-price-check-result');
        const addBtn = document.getElementById('btn-price-check-add');
        if (!resultEl) return;

        const q = String(query || '').trim().toLowerCase();
        if (!q) {
            this.posPriceCheckProduct = null;
            if (addBtn) addBtn.disabled = true;
            resultEl.innerHTML = '<p style="color: var(--text-muted); text-align: center; margin: 12px 0;">Escanea o escribe para buscar.</p>';
            return;
        }

        let match = this.posInventoryCache.find(p => String(p.code || '').toLowerCase() === q);
        if (!match) {
            match = this.posInventoryCache.find(p =>
                String(p.code || '').toLowerCase().includes(q) ||
                String(p.name || '').toLowerCase().includes(q)
            );
        }

        this.posPriceCheckProduct = match || null;
        if (addBtn) addBtn.disabled = !match;

        if (!match) {
            resultEl.innerHTML = '<p style="color: var(--danger); text-align: center; margin: 12px 0; font-weight: 700;">Producto no encontrado en inventario.</p>';
            return;
        }

        const hasWholesale = Number(match.wholesale_price) > 0 && Number(match.wholesale_min_qty) > 0;
        const stockText = match.stock <= 0 ? 'Agotado (0)' : `${match.stock} disponibles`;
        const stockColor = match.stock <= 0 ? 'var(--danger)' : (match.stock <= match.min_stock ? 'var(--warning)' : 'var(--success)');

        resultEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                    <span class="pos-cart-code">${this.escapeHtml(match.code)}</span>
                    <h4 style="margin:4px 0 0;font-size:1.08rem;">${this.escapeHtml(match.name)}</h4>
                    <small style="color:var(--text-muted);">${this.escapeHtml(match.category || 'General')}</small>
                </div>
            </div>
            <div class="pos-price-check-grid">
                <div class="pos-price-check-stat">
                    <span>Precio Público</span>
                    <strong style="color: var(--success);">$${this.formatMoney(match.sale_price)}</strong>
                </div>
                <div class="pos-price-check-stat">
                    <span>Mayoreo</span>
                    <strong>${hasWholesale ? `$${this.formatMoney(match.wholesale_price)} (desde ${match.wholesale_min_qty})` : 'No aplica'}</strong>
                </div>
                <div class="pos-price-check-stat">
                    <span>Existencia</span>
                    <strong style="color:${stockColor};">${stockText}</strong>
                </div>
                <div class="pos-price-check-stat">
                    <span>Ubicación</span>
                    <strong>${this.escapeHtml(match.location || 'Sin asignar')}</strong>
                </div>
            </div>
        `;
    },

    // ─── 2. Turnos y Corte de Caja (Alt+M) ────────────────────────────────────
    async refreshShiftBadge() {
        const btn = document.getElementById('btn-pos-shift-status');
        const txt = document.getElementById('pos-shift-status-text');
        if (!btn || !txt || !window.api?.cashShift) return;

        try {
            const active = await window.api.cashShift.getActive();
            if (active) {
                btn.classList.add('is-open');
                txt.textContent = `Turno #${active.id}`;
            } else {
                btn.classList.remove('is-open');
                txt.textContent = 'Sin turno';
            }
        } catch (_) {}
    },

    async openPosShiftModal() {
        const modal = document.getElementById('pos-shift-modal');
        if (!modal || !window.api?.cashShift) return;
        modal.hidden = false;
        await this.renderPosShiftModalContent();
    },

    async renderPosShiftModalContent() {
        const openSection = document.getElementById('pos-shift-open-section');
        const activeSection = document.getElementById('pos-shift-active-section');
        const summaryList = document.getElementById('pos-shift-summary-list');
        const historyEl = document.getElementById('pos-shift-history-list');

        try {
            const [active, history] = await Promise.all([
                window.api.cashShift.getActive(),
                window.api.cashShift.list(12)
            ]);

            if (active) {
                if (openSection) openSection.hidden = true;
                if (activeSection) activeSection.hidden = false;
                const summary = await window.api.cashShift.getSummary(active.id);
                this.posActiveShiftSummary = summary;

                if (summaryList && summary) {
                    const rows = [
                        ['Fondo inicial', `$${this.formatMoney(summary.opening_cash)}`],
                        [`Ventas en efectivo (${summary.sales_count})`, `$${this.formatMoney(summary.sales_cash)}`],
                        ['Ventas tarjeta', `$${this.formatMoney(summary.sales_card)}`],
                        ['Ventas transferencia', `$${this.formatMoney(summary.sales_transfer)}`],
                        ['Ventas a crédito (fiado)', `$${this.formatMoney(summary.sales_credit)}`],
                        ['Abonos taller (fuera de caja)', `$${this.formatMoney(summary.order_payments_cash)}`],
                        ['Abonos clientes (efectivo)', `$${this.formatMoney(summary.customer_payments_cash)}`],
                        ['Entradas manuales', `+$${this.formatMoney(summary.cash_in_total)}`],
                        ['Salidas manuales', `-$${this.formatMoney(summary.cash_out_total)}`],
                        ['Devoluciones', `-$${this.formatMoney(summary.returns_total)}`],
                        ['Efectivo esperado en caja', `$${this.formatMoney(summary.expected_cash)}`]
                    ];
                    summaryList.innerHTML = rows.map(([label, val], idx) => `
                        <div class="pos-shift-summary-row" ${idx === rows.length - 1 ? 'style="font-weight:800;font-size:0.95rem;color:var(--primary-color);"' : ''}>
                            <span>${label}</span>
                            <strong>${val}</strong>
                        </div>
                    `).join('');
                }
                const countedInput = document.getElementById('pos-shift-counted-cash');
                if (countedInput && !countedInput.value && summary) {
                    countedInput.value = Number(summary.expected_cash || 0).toFixed(2);
                }
                this.updateShiftDifferenceDisplay();
            } else {
                this.posActiveShiftSummary = null;
                if (openSection) openSection.hidden = false;
                if (activeSection) activeSection.hidden = true;
            }

            if (historyEl) {
                historyEl.innerHTML = (history || []).length === 0
                    ? '<small style="color:var(--text-muted);">Aún no hay turnos registrados.</small>'
                    : (history || []).map(s => `
                        <div class="pos-shift-history-row">
                            <span><strong>#${s.id}</strong> ${this.escapeHtml(s.opened_by || 'Cajero')} · ${this.formatDateTimeShort(s.opened_at)}</span>
                            <span>${s.status === 'Abierto'
                                ? '<span class="badge badge-success">Abierto</span>'
                                : `Esperado $${this.formatMoney(s.expected_cash)} · Dif $${this.formatMoney(s.difference)}`
                            }</span>
                        </div>
                    `).join('');
            }
            await this.refreshShiftBadge();
        } catch (err) {
            alert('Error cargando turno de caja: ' + err.message);
        }
    },

    recalculateDenomCash() {
        let total = 0;
        document.querySelectorAll('#pos-shift-modal [data-denom]').forEach(inp => {
            const denom = parseFloat(inp.dataset.denom) || 0;
            const qty = parseFloat(inp.value) || 0;
            if (qty > 0 && denom > 0) {
                total += denom * qty;
            }
        });
        const countedInput = document.getElementById('pos-shift-counted-cash');
        if (countedInput) {
            countedInput.value = total.toFixed(2);
            this.updateShiftDifferenceDisplay();
        }
    },

    updateShiftDifferenceDisplay() {
        const counted = parseFloat(document.getElementById('pos-shift-counted-cash')?.value) || 0;
        const expected = Number(this.posActiveShiftSummary?.expected_cash || 0);
        const diff = Math.round((counted - expected) * 100) / 100;
        const diffValEl = document.getElementById('pos-shift-diff-val');
        const diffBox = document.getElementById('pos-shift-diff-box');
        if (diffValEl) diffValEl.textContent = `${diff >= 0 ? '+' : '-'}$${this.formatMoney(Math.abs(diff))}`;
        if (diffBox) diffBox.classList.toggle('is-short', diff < 0);
    },

    async openNewCashShift() {
        const openingCash = parseFloat(document.getElementById('pos-shift-opening-cash')?.value) || 0;
        const openedBy = document.getElementById('pos-shift-opened-by')?.value.trim() || 'Cajero';
        const notes = document.getElementById('pos-shift-open-notes')?.value.trim() || '';
        try {
            await window.api.cashShift.open({ opening_cash: openingCash, opened_by: openedBy, notes });
            this.playPosSound('sale');
            await this.renderPosShiftModalContent();
        } catch (err) {
            alert(err.message);
        }
    },

    async submitCashMovement() {
        const type = document.getElementById('pos-mov-type')?.value || 'Salida';
        const amount = parseFloat(document.getElementById('pos-mov-amount')?.value) || 0;
        const reason = document.getElementById('pos-mov-reason')?.value.trim() || '';
        if (amount <= 0 || !reason) {
            alert('Ingresa un monto mayor a 0 y el concepto del movimiento.');
            return;
        }
        try {
            await window.api.cashShift.addMovement({ type, amount, reason });
            document.getElementById('pos-mov-amount').value = '';
            document.getElementById('pos-mov-reason').value = '';
            this.playPosSound('scan');
            await this.renderPosShiftModalContent();
        } catch (err) {
            alert(err.message);
        }
    },

    async closeCurrentCashShift() {
        if (!this.posActiveShiftSummary?.shift) return;
        const counted = parseFloat(document.getElementById('pos-shift-counted-cash')?.value) || 0;
        const notes = document.getElementById('pos-shift-close-notes')?.value.trim() || '';
        if (!confirm(`¿Confirmar cierre del turno (Corte Z) con $${this.formatMoney(counted)} contados?`)) return;

        try {
            const closedSummary = await window.api.cashShift.close({ counted_cash: counted, notes });
            this.playPosSound('sale');
            if (closedSummary?.shift?.id) {
                window.api.cashShift.generateCutPdf(closedSummary.shift.id).catch(() => {});
            }
            document.getElementById('pos-shift-counted-cash').value = '';
            document.getElementById('pos-shift-close-notes').value = '';
            document.querySelectorAll('#pos-shift-modal [data-denom]').forEach(inp => { inp.value = ''; });
            await this.renderPosShiftModalContent();
        } catch (err) {
            alert('No se pudo cerrar el turno: ' + err.message);
        }
    },

    async printShiftCutPdf() {
        const shiftId = this.posActiveShiftSummary?.shift?.id;
        if (!shiftId) return;
        try {
            await window.api.cashShift.generateCutPdf(shiftId);
        } catch (err) {
            alert('No se pudo generar el PDF de corte: ' + err.message);
        }
    },

    // ─── 5. Devoluciones Parciales (Alt+D) ────────────────────────────────────
    async openPosReturnModal(saleOrFolio = '') {
        const modal = document.getElementById('pos-return-modal');
        const folioInput = document.getElementById('pos-return-folio-input');
        const infoEl = document.getElementById('pos-return-sale-info');
        const tbody = document.getElementById('pos-return-items-tbody');
        if (!modal || !folioInput) return;

        this.posReturnSale = null;
        folioInput.value = typeof saleOrFolio === 'string' ? saleOrFolio : (saleOrFolio?.folio || '');
        if (infoEl) infoEl.textContent = '';
        if (tbody) tbody.innerHTML = '';
        document.getElementById('pos-return-total').textContent = '0.00';
        modal.hidden = false;

        if (folioInput.value) {
            await this.lookupReturnSale();
        } else {
            requestAnimationFrame(() => folioInput.focus());
        }
    },

    async lookupReturnSale() {
        const folio = document.getElementById('pos-return-folio-input')?.value.trim();
        const infoEl = document.getElementById('pos-return-sale-info');
        const tbody = document.getElementById('pos-return-items-tbody');
        if (!folio || !tbody) return;

        try {
            const res = await window.api.sales.list({ search: folio, limit: 15, offset: 0 });
            const found = (res.data || []).find(s => String(s.folio).toLowerCase() === folio.toLowerCase()) || (res.data || [])[0];
            if (!found) {
                if (infoEl) infoEl.textContent = 'No se encontró ninguna venta con ese folio.';
                tbody.innerHTML = '';
                this.posReturnSale = null;
                return;
            }

            const sale = await window.api.sales.get(found.id);
            this.posReturnSale = sale;
            if (infoEl) {
                infoEl.textContent = `Folio ${sale.folio} · ${sale.customer_name || 'Público general'} · Total $${this.formatMoney(sale.total)} · Estado: ${sale.status}`;
            }

            if (sale.status === 'Cancelada') {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--danger);padding:16px;">Esta venta ya está cancelada.</td></tr>';
                return;
            }

            const returnedByItem = {};
            (sale.returns || []).forEach(r => {
                (r.items || []).forEach(ri => {
                    returnedByItem[ri.sale_item_id] = (returnedByItem[ri.sale_item_id] || 0) + (Number(ri.quantity) || 0);
                });
            });

            tbody.innerHTML = '';
            (sale.items || []).forEach(item => {
                const already = returnedByItem[item.id] || 0;
                const avail = Math.max(Number(item.quantity) - already, 0);
                const unitEff = item.quantity > 0 ? item.line_total / item.quantity : item.unit_price;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${this.escapeHtml(item.description)}</td>
                    <td>${item.quantity}</td>
                    <td>${already}</td>
                    <td>
                        <input type="number" min="0" max="${avail}" step="1" value="0"
                            data-return-item-id="${item.id}" data-return-unit="${unitEff}"
                            style="width:74px;height:30px;text-align:center;" ${avail <= 0 ? 'disabled' : ''}>
                    </td>
                    <td class="return-row-refund">$0.00</td>
                `;
                const qtyInp = tr.querySelector('input');
                qtyInp?.addEventListener('input', () => this.recalculateReturnTotal());
                tbody.appendChild(tr);
            });
            this.recalculateReturnTotal();
        } catch (err) {
            alert('Error buscando venta: ' + err.message);
        }
    },

    recalculateReturnTotal() {
        let total = 0;
        document.querySelectorAll('#pos-return-items-tbody tr').forEach(tr => {
            const inp = tr.querySelector('input[data-return-item-id]');
            const cell = tr.querySelector('.return-row-refund');
            if (!inp || !cell) return;
            const max = parseFloat(inp.max) || 0;
            let qty = Math.max(0, Math.min(max, parseFloat(inp.value) || 0));
            const unit = parseFloat(inp.dataset.returnUnit) || 0;
            const refund = Math.round(qty * unit * 100) / 100;
            cell.textContent = `$${this.formatMoney(refund)}`;
            total += refund;
        });
        document.getElementById('pos-return-total').textContent = this.formatMoney(total);
    },

    async submitSaleReturn() {
        if (!this.posReturnSale) return;
        const items = [];
        document.querySelectorAll('#pos-return-items-tbody input[data-return-item-id]').forEach(inp => {
            const qty = parseFloat(inp.value) || 0;
            if (qty > 0) {
                items.push({ sale_item_id: Number(inp.dataset.returnItemId), quantity: qty });
            }
        });
        if (!items.length) {
            alert('Indica al menos 1 artículo y su cantidad a devolver.');
            return;
        }
        const reason = document.getElementById('pos-return-reason')?.value.trim() || 'Devolución en mostrador';
        const restock = Boolean(document.getElementById('pos-return-restock')?.checked);

        try {
            const updatedSale = await window.api.sales.createReturn(this.posReturnSale.id, { items, reason, restock });
            this.playPosSound('sale');
            this.closeExtraPosModal('return');
            this.loadPosInventoryCache?.().catch(() => {});
            this.refreshShiftBadge().catch(() => {});
            if (this.currentSale && this.currentSale.id === updatedSale.id) {
                this.currentSale = updatedSale;
                this.renderSaleDetail?.();
            }
            alert(`Devolución registrada sobre venta ${updatedSale.folio}.`);
        } catch (err) {
            alert('No se pudo registrar la devolución: ' + err.message);
        }
    },

    // ─── 6. Cobro Directo de Órdenes en Caja (Alt+O) ──────────────────────────
    async openPosOrderChargeModal() {
        const modal = document.getElementById('pos-order-charge-modal');
        const input = document.getElementById('pos-order-search-input');
        if (!modal) return;

        modal.hidden = false;
        try {
            const res = await window.api.orders.list({ lifecycle: 'active', limit: 80, offset: 0 });
            this.posOrdersCache = (res.data || []).filter(o => Number(o.remaining_balance) > 0 && o.status !== 'Cancelado');
            this.renderPosOrderChargeList(input?.value || '');
        } catch (err) {
            console.error('Error cargando órdenes pendientes:', err);
        }
        requestAnimationFrame(() => input?.focus());
    },

    renderPosOrderChargeList(query = '') {
        const tbody = document.getElementById('pos-order-charge-tbody');
        if (!tbody) return;
        const q = String(query || '').trim().toLowerCase();
        const filtered = !q
            ? this.posOrdersCache
            : this.posOrdersCache.filter(o =>
                String(o.folio || '').toLowerCase().includes(q) ||
                String(o.customer_name || '').toLowerCase().includes(q) ||
                String(o.device_brand || '').toLowerCase().includes(q) ||
                String(o.device_model || '').toLowerCase().includes(q)
            );

        tbody.innerHTML = '';
        if (!filtered.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">No hay órdenes con saldo pendiente.</td></tr>';
            return;
        }

        filtered.forEach(order => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${this.escapeHtml(order.folio)}</strong></td>
                <td>${this.escapeHtml(order.customer_name || '--')}</td>
                <td>${this.escapeHtml(`${order.device_brand || ''} ${order.device_model || ''}`.trim() || '--')}</td>
                <td><span class="badge ${this.getBadgeClass ? this.getBadgeClass(order.status) : ''}">${this.escapeHtml(order.status)}</span></td>
                <td><strong style="color:var(--warning);">$${this.formatMoney(order.remaining_balance)}</strong></td>
                <td><button type="button" class="btn btn-sm btn-primary"><i class="fa-solid fa-plus"></i> Cobrar</button></td>
            `;
            tr.querySelector('button')?.addEventListener('click', () => {
                const deliver = Boolean(document.getElementById('pos-order-deliver-check')?.checked);
                this.addOrderToPosCart(order, deliver);
                this.closeExtraPosModal('order-charge');
            });
            tbody.appendChild(tr);
        });
    },

    addOrderToPosCart(order, deliverOnPay = true) {
        if (!order) return;
        const balance = Math.max(Number(order.remaining_balance) || 0, 0);
        if (balance <= 0) {
            alert(`La orden ${order.folio} ya no tiene saldo pendiente.`);
            return;
        }
        const ticket = this.getActiveTicket();
        if (ticket.items.some(i => i.order_id === order.id)) {
            alert(`La orden ${order.folio} ya está agregada en este ticket.`);
            return;
        }

        const device = `${order.device_brand || ''} ${order.device_model || ''}`.trim();
        ticket.items.push({
            product_id: null,
            order_id: order.id,
            deliver_order: Boolean(deliverOnPay),
            code: order.folio,
            description: `Reparación ${order.folio}${device ? ` (${device})` : ''}`,
            quantity: 1,
            unit_price: balance,
            base_unit_price: balance,
            discount: 0,
            line_total: balance,
            max_stock: null
        });

        if (!ticket.customerName && order.customer_name) {
            ticket.customerName = order.customer_name;
            ticket.customerPhone = order.customer_phone || '';
        }

        this.posSelectedRowIndex = ticket.items.length - 1;
        this.saleCart = ticket.items;
        this.savePosState();
        this.syncFormFromActiveTicket();
        this.renderPosTickets();
        this.renderSaleCart();
        this.playPosSound('scan');
    },

    // ─── 8. Clientes Frecuentes (Opcional) y Ventas a Crédito / Fiado ─────────
    async loadCustomersCache() {
        if (!window.api?.customers) return;
        try {
            const list = await window.api.customers.list({});
            this.posCustomersCache = Array.isArray(list) ? list : [];
            this.populateCreditCustomerSelect();
        } catch (_) {}
    },

    populateCreditCustomerSelect() {
        const select = document.getElementById('pos-credit-customer-select');
        if (!select) return;
        const prev = select.value;
        select.innerHTML = '<option value="">Selecciona un cliente...</option>';
        this.posCustomersCache.forEach(c => {
            const opt = document.createElement('option');
            opt.value = String(c.id);
            opt.textContent = `${c.name}${c.phone ? ` (${c.phone})` : ''}${c.balance > 0 ? ` — Debe $${this.formatMoney(c.balance)}` : ''}`;
            select.appendChild(opt);
        });
        if (prev) select.value = prev;
    },

    onCreditCustomerSelected(customerId) {
        const infoEl = document.getElementById('pos-credit-customer-info');
        const c = this.posCustomersCache.find(item => String(item.id) === String(customerId));
        const hid = document.getElementById('sale-customer-id');
        const nameEl = document.getElementById('sale-customer-name');
        const phoneEl = document.getElementById('sale-customer-phone');

        if (c) {
            if (hid) hid.value = String(c.id);
            if (nameEl) nameEl.value = c.name;
            if (phoneEl) phoneEl.value = c.phone || '';
            if (infoEl) {
                const limitTxt = c.credit_limit > 0 ? ` · Límite: $${this.formatMoney(c.credit_limit)}` : ' · Sin límite';
                infoEl.textContent = `Saldo actual: $${this.formatMoney(c.balance)}${limitTxt}`;
            }
        } else if (infoEl) {
            infoEl.textContent = 'Solo obligatorio para ventas a crédito.';
        }
        this.updateCreditPreview();
    },

    updateCreditPreview() {
        const previewEl = document.getElementById('pos-credit-balance-preview');
        if (!previewEl) return;
        const total = this.getSaleTotal ? this.getSaleTotal() : 0;
        const adv = Math.max(0, parseFloat(document.getElementById('pos-credit-advance')?.value) || 0);
        previewEl.textContent = this.formatMoney(Math.max(total - adv, 0));
    },

    renderCustomerAutocomplete(query) {
        const list = document.getElementById('pos-customer-autocomplete');
        const nameInput = document.getElementById('sale-customer-name');
        if (!list || !nameInput) return;

        const q = String(query || '').trim().toLowerCase();
        if (!q || !this.posCustomersCache.length) {
            list.hidden = true;
            return;
        }
        const matches = this.posCustomersCache.filter(c =>
            String(c.name || '').toLowerCase().includes(q) ||
            String(c.phone || '').toLowerCase().includes(q)
        ).slice(0, 6);

        if (!matches.length) {
            list.hidden = true;
            return;
        }

        list.innerHTML = '';
        list.hidden = false;
        matches.forEach(c => {
            const div = document.createElement('div');
            div.className = 'autocomplete-suggestion-item';
            div.innerHTML = `
                <div class="suggestion-main">
                    <span class="suggestion-name">${this.escapeHtml(c.name)}</span>
                    <span class="suggestion-code">${this.escapeHtml(c.phone || 'Sin teléfono')}</span>
                </div>
                <div class="suggestion-details">
                    <span class="suggestion-price">${c.balance > 0 ? `Saldo $${this.formatMoney(c.balance)}` : 'Al corriente'}</span>
                </div>
            `;
            div.addEventListener('click', () => {
                document.getElementById('sale-customer-id').value = String(c.id);
                nameInput.value = c.name;
                const phoneEl = document.getElementById('sale-customer-phone');
                if (phoneEl) phoneEl.value = c.phone || '';
                const creditSel = document.getElementById('pos-credit-customer-select');
                if (creditSel) creditSel.value = String(c.id);
                this.syncActiveTicketFromForm?.();
                list.hidden = true;
            });
            list.appendChild(div);
        });
    },

    async openPosCustomersModal() {
        const modal = document.getElementById('pos-customers-modal');
        if (!modal) return;
        await this.loadCustomersCache();
        this.resetCustomerModalForm();
        this.renderCustomersTable();
        modal.hidden = false;
    },

    resetCustomerModalForm() {
        this.posSelectedCustomerForEdit = null;
        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
        setVal('pc-id', '');
        setVal('pc-name', '');
        setVal('pc-phone', '');
        setVal('pc-limit', '');
        setVal('pc-notes', '');
        const payBox = document.getElementById('pos-customer-pay-box');
        if (payBox) payBox.hidden = true;
    },

    renderCustomersTable() {
        const tbody = document.getElementById('pos-customers-tbody');
        if (!tbody) return;
        const q = String(document.getElementById('pos-customers-search')?.value || '').trim().toLowerCase();
        const onlyDebt = Boolean(document.getElementById('pos-customers-only-debt')?.checked);

        const list = this.posCustomersCache.filter(c => {
            if (onlyDebt && !(Number(c.balance) > 0)) return false;
            if (!q) return true;
            return String(c.name || '').toLowerCase().includes(q) || String(c.phone || '').toLowerCase().includes(q);
        });

        tbody.innerHTML = '';
        if (!list.length) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:16px;">No hay clientes registrados.</td></tr>';
            return;
        }

        list.forEach(c => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${this.escapeHtml(c.name)}</strong></td>
                <td>${this.escapeHtml(c.phone || '--')}</td>
                <td><strong style="color:${c.balance > 0 ? 'var(--danger)' : 'var(--success)'};">$${this.formatMoney(c.balance)}</strong></td>
                <td>
                    <button type="button" class="btn btn-sm btn-secondary" title="Seleccionar / Abonar"><i class="fa-solid fa-pen"></i></button>
                </td>
            `;
            tr.addEventListener('click', () => this.selectCustomerInModal(c));
            tbody.appendChild(tr);
        });
    },

    selectCustomerInModal(customer) {
        this.posSelectedCustomerForEdit = customer;
        document.getElementById('pc-id').value = String(customer.id);
        document.getElementById('pc-name').value = customer.name || '';
        document.getElementById('pc-phone').value = customer.phone || '';
        document.getElementById('pc-limit').value = customer.credit_limit || '';
        document.getElementById('pc-notes').value = customer.notes || '';

        const payBox = document.getElementById('pos-customer-pay-box');
        const balSpan = document.getElementById('pc-selected-balance');
        if (payBox) {
            payBox.hidden = !(Number(customer.balance) > 0);
            if (balSpan) balSpan.textContent = `$${this.formatMoney(customer.balance)}`;
            document.getElementById('pc-pay-amount').value = customer.balance > 0 ? Number(customer.balance).toFixed(2) : '';
        }
    },

    async saveCustomerFromModal() {
        const id = document.getElementById('pc-id')?.value;
        const payload = {
            name: document.getElementById('pc-name')?.value.trim() || '',
            phone: document.getElementById('pc-phone')?.value.trim() || '',
            credit_limit: parseFloat(document.getElementById('pc-limit')?.value) || 0,
            notes: document.getElementById('pc-notes')?.value.trim() || ''
        };
        if (!payload.name) {
            alert('El nombre del cliente es obligatorio.');
            return;
        }
        try {
            const saved = id
                ? await window.api.customers.update(Number(id), payload)
                : await window.api.customers.create(payload);
            await this.loadCustomersCache();
            this.renderCustomersTable();
            if (saved) this.selectCustomerInModal(saved);
            this.playPosSound('scan');
        } catch (err) {
            alert('No se pudo guardar el cliente: ' + err.message);
        }
    },

    async applyCustomerPayment() {
        const customer = this.posSelectedCustomerForEdit;
        if (!customer) return;
        const amount = parseFloat(document.getElementById('pc-pay-amount')?.value) || 0;
        const method = document.getElementById('pc-pay-method')?.value || 'Efectivo';
        const note = document.getElementById('pc-pay-note')?.value.trim() || 'Abono en mostrador';
        if (amount <= 0) {
            alert('Ingresa un monto de abono válido.');
            return;
        }
        try {
            const updated = await window.api.customers.addPayment(customer.id, { amount, method, note });
            this.playPosSound('sale');
            await this.loadCustomersCache();
            this.renderCustomersTable();
            this.selectCustomerInModal(updated);
            this.refreshShiftBadge().catch(() => {});
        } catch (err) {
            alert('No se pudo registrar el abono: ' + err.message);
        }
    }
};
