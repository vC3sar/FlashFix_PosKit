const POS_TICKETS_STORAGE_KEY = 'flashfix.posTickets';
const POS_ACTIVE_TICKET_KEY = 'flashfix.posActiveTicketId';
const POS_CUSTOM_BUTTONS_KEY = 'flashfix.posCustomButtons';
const POS_QUICK_COLLAPSED_KEY = 'flashfix.posQuickCollapsed';

const DEFAULT_CUSTOM_POS_BUTTONS = [
    { id: 'c1', description: 'Mica de cristal', price: 100 },
    { id: 'c2', description: 'Diagnóstico / Revisión', price: 100 },
    { id: 'c3', description: 'Limpieza centro de carga', price: 150 },
    { id: 'c4', description: 'Instalación de accesorio', price: 50 }
];

export const saleMethods = {
    currentSalesPage: 1,
    salesPerPage: 50,
    posTickets: [],
    activeTicketId: null,
    posTicketSeq: 1,
    posSelectedRowIndex: -1,
    posInventoryCache: [],
    posCustomButtons: [],
    posQuickTab: 'inventory',
    posQuickCategory: '',
    posAutocompleteMatches: [],
    posAutocompleteIndex: -1,
    posSearchMatches: [],
    posSearchHighlightIndex: 0,
    lastCompletedSale: null,
    _posInitialized: false,

    escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    initPos() {
        if (this._posInitialized) return;
        this._posInitialized = true;

        this.loadPosState();
        this.bindPosEvents();

        try {
            const quickPanel = document.getElementById('pos-quick-panel');
            if (quickPanel && localStorage.getItem(POS_QUICK_COLLAPSED_KEY) === '1') {
                quickPanel.classList.add('is-collapsed');
            }
        } catch (_) {}

        this.renderPosTickets();
        this.syncFormFromActiveTicket();
        this.renderSaleCart();
        this.renderPosQuickPanel();
    },

    loadPosState() {
        try {
            const rawTickets = localStorage.getItem(POS_TICKETS_STORAGE_KEY);
            if (rawTickets) {
                const parsed = JSON.parse(rawTickets);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    this.posTickets = parsed;
                }
            }
        } catch (_) {}

        if (!this.posTickets.length) {
            this.posTickets = [this.buildEmptyTicket(1)];
        }

        const maxNum = this.posTickets.reduce((max, t) => {
            const m = String(t.name || '').match(/(\d+)$/);
            return m ? Math.max(max, parseInt(m[1], 10)) : max;
        }, this.posTickets.length);
        this.posTicketSeq = Math.max(maxNum, this.posTickets.length);

        try {
            const storedId = localStorage.getItem(POS_ACTIVE_TICKET_KEY);
            if (storedId && this.posTickets.some(t => t.id === storedId)) {
                this.activeTicketId = storedId;
            }
        } catch (_) {}

        if (!this.activeTicketId || !this.posTickets.some(t => t.id === this.activeTicketId)) {
            this.activeTicketId = this.posTickets[0].id;
        }

        try {
            const rawCustom = localStorage.getItem(POS_CUSTOM_BUTTONS_KEY);
            if (rawCustom) {
                const parsedCustom = JSON.parse(rawCustom);
                if (Array.isArray(parsedCustom)) {
                    this.posCustomButtons = parsedCustom;
                }
            } else {
                this.posCustomButtons = [...DEFAULT_CUSTOM_POS_BUTTONS];
            }
        } catch (_) {
            this.posCustomButtons = [...DEFAULT_CUSTOM_POS_BUTTONS];
        }

        this.saleCart = this.getActiveTicket().items;
    },

    savePosState() {
        try {
            localStorage.setItem(POS_TICKETS_STORAGE_KEY, JSON.stringify(this.posTickets));
            localStorage.setItem(POS_ACTIVE_TICKET_KEY, String(this.activeTicketId || ''));
        } catch (_) {}
    },

    savePosCustomButtons() {
        try {
            localStorage.setItem(POS_CUSTOM_BUTTONS_KEY, JSON.stringify(this.posCustomButtons));
        } catch (_) {}
    },

    buildEmptyTicket(seqNumber) {
        return {
            id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: `Ticket ${seqNumber}`,
            items: [],
            discount: 0,
            paymentMethod: 'Efectivo',
            cashReceived: '',
            customerId: '',
            customerName: '',
            customerPhone: '',
            note: ''
        };
    },

    getActiveTicket() {
        let ticket = this.posTickets.find(t => t.id === this.activeTicketId);
        if (!ticket) {
            if (!this.posTickets.length) {
                this.posTickets = [this.buildEmptyTicket(1)];
                this.posTicketSeq = 1;
            }
            ticket = this.posTickets[0];
            this.activeTicketId = ticket.id;
        }
        this.saleCart = ticket.items;
        return ticket;
    },

    syncActiveTicketFromForm() {
        const ticket = this.getActiveTicket();
        const discountEl = document.getElementById('sale-discount');
        const methodEl = document.getElementById('sale-payment-method');
        const cashEl = document.getElementById('sale-cash-received');
        const custIdEl = document.getElementById('sale-customer-id');
        const nameEl = document.getElementById('sale-customer-name');
        const phoneEl = document.getElementById('sale-customer-phone');
        const noteEl = document.getElementById('sale-note');

        if (discountEl) ticket.discount = Math.max(parseFloat(discountEl.value) || 0, 0);
        if (methodEl) ticket.paymentMethod = methodEl.value || 'Efectivo';
        if (cashEl) ticket.cashReceived = cashEl.value;
        if (custIdEl) ticket.customerId = custIdEl.value;
        if (nameEl) ticket.customerName = nameEl.value;
        if (phoneEl) ticket.customerPhone = phoneEl.value;
        if (noteEl) ticket.note = noteEl.value;
        this.savePosState();
    },

    syncFormFromActiveTicket() {
        const ticket = this.getActiveTicket();
        const discountEl = document.getElementById('sale-discount');
        const methodEl = document.getElementById('sale-payment-method');
        const cashEl = document.getElementById('sale-cash-received');
        const custIdEl = document.getElementById('sale-customer-id');
        const nameEl = document.getElementById('sale-customer-name');
        const phoneEl = document.getElementById('sale-customer-phone');
        const noteEl = document.getElementById('sale-note');

        if (discountEl) discountEl.value = ticket.discount ? String(ticket.discount) : '';
        if (methodEl) methodEl.value = ticket.paymentMethod || 'Efectivo';
        if (cashEl) cashEl.value = ticket.cashReceived || '';
        if (custIdEl) custIdEl.value = ticket.customerId || '';
        if (nameEl) nameEl.value = ticket.customerName || '';
        if (phoneEl) phoneEl.value = ticket.customerPhone || '';
        if (noteEl) noteEl.value = ticket.note || '';

        this.selectPaymentMethod(ticket.paymentMethod || 'Efectivo', false);
    },

    bindPosEvents() {
        const entryInput = document.getElementById('sale-item-description');
        const autocompleteList = document.getElementById('sale-autocomplete-list');

        if (entryInput) {
            entryInput.addEventListener('input', () => this.handlePosEntryInput());
            entryInput.addEventListener('keydown', (e) => this.handlePosEntryKeydown(e));
        }

        document.addEventListener('click', (e) => {
            if (autocompleteList && entryInput && e.target !== entryInput && !autocompleteList.contains(e.target)) {
                autocompleteList.hidden = true;
            }
        });

        document.getElementById('btn-pos-new-ticket')?.addEventListener('click', () => this.createPosTicket());
        document.getElementById('btn-pos-toggle-quick')?.addEventListener('click', () => this.toggleQuickPanel());
        document.getElementById('btn-pos-clear-ticket')?.addEventListener('click', () => this.clearActiveTicket(true));
        document.getElementById('btn-pos-open-search')?.addEventListener('click', () => this.openPosSearchModal());
        document.getElementById('btn-pos-open-common')?.addEventListener('click', () => this.openPosCommonModal(false));
        document.getElementById('btn-pos-open-checkout')?.addEventListener('click', () => this.openCheckoutModal());
        document.getElementById('btn-pos-add-custom-quick')?.addEventListener('click', () => this.openPosCommonModal(true));

        document.getElementById('pos-quick-tab-inventory')?.addEventListener('click', () => {
            this.posQuickTab = 'inventory';
            this.renderPosQuickPanel();
        });
        document.getElementById('pos-quick-tab-custom')?.addEventListener('click', () => {
            this.posQuickTab = 'custom';
            this.renderPosQuickPanel();
        });

        document.querySelectorAll('#pos-method-pills .pos-method-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectPaymentMethod(btn.dataset.method || 'Efectivo', true);
            });
        });

        document.querySelectorAll('#pos-checkout-modal .pos-bill-btn').forEach(btn => {
            btn.addEventListener('click', () => this.applyCashBill(btn.dataset.bill));
        });

        document.querySelectorAll('[data-quick-discount]').forEach(btn => {
            btn.addEventListener('click', () => this.applyQuickDiscount(btn.dataset.quickDiscount));
        });

        ['pos-mixed-cash', 'pos-mixed-card', 'pos-mixed-transfer'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', () => this.updateMixedPaymentsRemaining());
        });
        document.getElementById('btn-mixed-fill-cash')?.addEventListener('click', () => this.fillMixedRemaining('pos-mixed-cash'));
        document.getElementById('btn-mixed-fill-card')?.addEventListener('click', () => this.fillMixedRemaining('pos-mixed-card'));
        document.getElementById('btn-mixed-fill-transfer')?.addEventListener('click', () => this.fillMixedRemaining('pos-mixed-transfer'));

        ['sale-discount', 'sale-cash-received', 'sale-customer-name', 'sale-customer-phone', 'sale-note'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                this.syncActiveTicketFromForm();
                this.renderSaleCart();
                this.updateCheckoutModalDisplay();
                this.updateMixedPaymentsRemaining();
                this.updateCreditPreview?.();
            });
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.completeSale({ printMode: 'auto' });
                }
            });
        });

        document.getElementById('btn-complete-sale-print')?.addEventListener('click', () => {
            this.completeSale({ printMode: 'pdf' });
        });
        document.getElementById('btn-complete-sale-thermal')?.addEventListener('click', () => {
            this.completeSale({ printMode: 'thermal' });
        });

        document.querySelectorAll('[data-close-pos-modal]').forEach(el => {
            el.addEventListener('click', () => {
                const target = el.getAttribute('data-close-pos-modal');
                if (target === 'checkout') this.closeCheckoutModal();
                else if (target === 'search') this.closePosSearchModal();
                else if (target === 'common') this.closePosCommonModal();
            });
        });

        const searchModalInput = document.getElementById('pos-search-modal-input');
        if (searchModalInput) {
            searchModalInput.addEventListener('input', () => {
                this.posSearchHighlightIndex = 0;
                this.renderPosSearchResults(searchModalInput.value);
            });
            searchModalInput.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (this.posSearchMatches.length > 0) {
                        this.posSearchHighlightIndex = Math.min(this.posSearchHighlightIndex + 1, this.posSearchMatches.length - 1);
                        this.renderPosSearchResults(searchModalInput.value);
                    }
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (this.posSearchMatches.length > 0) {
                        this.posSearchHighlightIndex = Math.max(this.posSearchHighlightIndex - 1, 0);
                        this.renderPosSearchResults(searchModalInput.value);
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    const selected = this.posSearchMatches[this.posSearchHighlightIndex];
                    if (selected) {
                        this.addProductDirectlyToCart(selected, 1);
                        if (!e.shiftKey) {
                            this.closePosSearchModal();
                        }
                    }
                }
            });
        }

        ['pos-common-description', 'sale-item-quantity', 'sale-item-price'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.addSaleCartItem();
                }
            });
        });

        document.getElementById('btn-pos-last-thermal')?.addEventListener('click', () => this.reprintLastSale('thermal'));
        document.getElementById('btn-pos-last-ticket')?.addEventListener('click', () => this.reprintLastSale('pdf'));
        document.getElementById('btn-pos-last-wa')?.addEventListener('click', async () => {
            if (!this.lastCompletedSale) return;
            try {
                await window.api.sales.openWhatsApp(this.lastCompletedSale);
            } catch (e) {
                if (e?.message !== 'Not available') {
                    alert('No se pudo abrir WhatsApp: ' + e.message);
                }
            }
        });
        document.getElementById('btn-pos-last-detail')?.addEventListener('click', () => {
            if (!this.lastCompletedSale) return;
            this.loadSaleDetail(this.lastCompletedSale.id);
        });
        document.getElementById('btn-pos-last-dismiss')?.addEventListener('click', () => {
            const bar = document.getElementById('pos-last-sale-bar');
            if (bar) bar.hidden = true;
        });
    },

    async reprintLastSale(mode) {
        if (!this.lastCompletedSale) {
            alert('Aún no hay una venta reciente para reimprimir.');
            return;
        }
        try {
            const format = this.currentAppSettings?.ticket_format || 'a4';
            const useThermal = mode === 'thermal' || (mode !== 'pdf' && (format === 'thermal80' || format === 'thermal58'));
            if (useThermal && window.api?.sales?.printThermal) {
                const res = await window.api.sales.printThermal(this.lastCompletedSale, { format });
                if (res && res.skipped) {
                    if (confirm(`${res.reason}\n\n¿Deseas generar el ticket en PDF en su lugar? (Cancelar para omitir)`)) {
                        await window.api.sales.generateTicket(this.lastCompletedSale, { format });
                    }
                }
            } else {
                await window.api.sales.generateTicket(this.lastCompletedSale, { format });
            }
        } catch (err) {
            alert('No se pudo reimprimir el ticket: ' + err.message);
        }
    },

    async onEnterPosView() {
        this.initPos();
        if (!this.posInventoryCache.length) {
            await this.loadPosInventoryCache();
        } else {
            this.loadPosInventoryCache().catch(() => {});
        }
        this.renderPosTickets();
        this.renderSaleCart();
        this.refreshShiftBadge?.().catch(() => {});
        this.focusPosEntry();
    },

    focusPosEntry() {
        requestAnimationFrame(() => {
            const input = document.getElementById('sale-item-description');
            if (input && !this.isAnyPosModalOpen() && !this.isPinLockOpen?.()) {
                input.focus();
            }
        });
    },

    async loadPosInventoryCache() {
        try {
            const list = await window.api.inventory.list({});
            this.posInventoryCache = Array.isArray(list) ? list : [];
            this.renderPosQuickPanel();
            if (!document.getElementById('pos-search-modal')?.hidden) {
                const q = document.getElementById('pos-search-modal-input')?.value || '';
                this.renderPosSearchResults(q);
            }
        } catch (err) {
            console.error('Error cargando inventario para POS:', err);
        }
    },

    toggleQuickPanel() {
        const panel = document.getElementById('pos-quick-panel');
        if (!panel) return;
        panel.classList.toggle('is-collapsed');
        try {
            localStorage.setItem(POS_QUICK_COLLAPSED_KEY, panel.classList.contains('is-collapsed') ? '1' : '0');
        } catch (_) {}
    },

    createPosTicket() {
        this.syncActiveTicketFromForm();
        this.posTicketSeq += 1;
        const ticket = this.buildEmptyTicket(this.posTicketSeq);
        this.posTickets.push(ticket);
        this.activeTicketId = ticket.id;
        this.posSelectedRowIndex = -1;
        this.savePosState();
        this.syncFormFromActiveTicket();
        this.renderPosTickets();
        this.renderSaleCart();
        this.focusPosEntry();
    },

    switchPosTicket(ticketId) {
        if (ticketId === this.activeTicketId) return;
        this.syncActiveTicketFromForm();
        this.activeTicketId = ticketId;
        this.posSelectedRowIndex = -1;
        this.savePosState();
        this.syncFormFromActiveTicket();
        this.renderPosTickets();
        this.renderSaleCart();
        this.focusPosEntry();
    },

    closePosTicket(ticketId) {
        const ticket = this.posTickets.find(t => t.id === ticketId);
        if (!ticket) return;
        if (ticket.items.length > 0 && !confirm(`¿Cerrar "${ticket.name}" con ${ticket.items.length} artículo(s)?`)) {
            return;
        }
        if (this.posTickets.length === 1) {
            this.posTicketSeq = 1;
            this.posTickets = [this.buildEmptyTicket(1)];
            this.activeTicketId = this.posTickets[0].id;
        } else {
            const idx = this.posTickets.findIndex(t => t.id === ticketId);
            this.posTickets.splice(idx, 1);
            if (this.activeTicketId === ticketId) {
                const nextTicket = this.posTickets[Math.max(0, idx - 1)] || this.posTickets[0];
                this.activeTicketId = nextTicket.id;
            }
        }
        this.posSelectedRowIndex = -1;
        this.savePosState();
        this.syncFormFromActiveTicket();
        this.renderPosTickets();
        this.renderSaleCart();
        this.focusPosEntry();
    },

    clearActiveTicket(askConfirm = true) {
        const ticket = this.getActiveTicket();
        if (askConfirm && ticket.items.length > 0 && !confirm('¿Limpiar todos los artículos de este ticket?')) {
            return;
        }
        ticket.items = [];
        ticket.discount = 0;
        ticket.cashReceived = '';
        ticket.customerId = '';
        ticket.customerName = '';
        ticket.customerPhone = '';
        ticket.note = '';
        ticket.paymentMethod = 'Efectivo';
        this.posSelectedRowIndex = -1;
        this.saleCart = ticket.items;
        this.savePosState();
        this.syncFormFromActiveTicket();
        this.renderPosTickets();
        this.renderSaleCart();
        this.focusPosEntry();
    },

    renderPosTickets() {
        const container = document.getElementById('pos-tickets-list');
        if (!container) return;
        container.innerHTML = '';

        this.posTickets.forEach(ticket => {
            const isActive = ticket.id === this.activeTicketId;
            const itemCount = ticket.items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
            const tab = document.createElement('div');
            tab.className = `pos-ticket-tab${isActive ? ' active' : ''}`;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
            tab.innerHTML = `
                <span>${this.escapeHtml(ticket.name)}</span>
                <span class="pos-ticket-count">${Math.round(itemCount * 1000) / 1000}</span>
                <button type="button" class="pos-ticket-close" title="Cerrar ticket" aria-label="Cerrar ${this.escapeHtml(ticket.name)}">×</button>
            `;
            tab.addEventListener('click', (e) => {
                if (e.target.closest('.pos-ticket-close')) {
                    e.stopPropagation();
                    this.closePosTicket(ticket.id);
                    return;
                }
                this.switchPosTicket(ticket.id);
            });
            container.appendChild(tab);
        });
    },

    parsePosEntryQuery(rawValue) {
        const trimmed = String(rawValue || '').trim();
        const match = trimmed.match(/^(\d+(?:\.\d+)?)\*(.+)$/);
        if (match) {
            const qty = parseFloat(match[1]);
            const term = match[2].trim();
            if (Number.isFinite(qty) && qty > 0 && term) {
                return { qty, term };
            }
        }
        return { qty: 1, term: trimmed };
    },

    async handlePosEntryInput() {
        const input = document.getElementById('sale-item-description');
        const list = document.getElementById('sale-autocomplete-list');
        if (!input || !list) return;

        const { term } = this.parsePosEntryQuery(input.value);
        if (!term) {
            this.posAutocompleteMatches = [];
            this.posAutocompleteIndex = -1;
            list.hidden = true;
            return;
        }

        if (!this.posInventoryCache.length) {
            await this.loadPosInventoryCache();
        }

        const q = term.toLowerCase();
        const matches = this.posInventoryCache.filter(p =>
            String(p.code || '').toLowerCase().includes(q) ||
            String(p.name || '').toLowerCase().includes(q) ||
            String(p.description || '').toLowerCase().includes(q)
        );

        this.posAutocompleteMatches = matches.slice(0, 8);
        this.posAutocompleteIndex = this.posAutocompleteMatches.length ? 0 : -1;
        this.renderPosAutocomplete();
    },

    renderPosAutocomplete() {
        const input = document.getElementById('sale-item-description');
        const list = document.getElementById('sale-autocomplete-list');
        if (!input || !list) return;

        if (!this.posAutocompleteMatches.length) {
            list.hidden = true;
            return;
        }

        const { qty } = this.parsePosEntryQuery(input.value);
        list.innerHTML = '';
        list.hidden = false;

        this.posAutocompleteMatches.forEach((product, idx) => {
            const div = document.createElement('div');
            div.className = `autocomplete-suggestion-item${idx === this.posAutocompleteIndex ? ' is-active' : ''}`;

            let stockText = `Stock: ${product.stock}`;
            let stockClass = 'stock-ok';
            if (product.stock === 0) {
                stockText = 'Agotado';
                stockClass = 'stock-out';
            } else if (product.stock <= product.min_stock) {
                stockText = `Bajo: ${product.stock}`;
                stockClass = 'stock-low';
            }

            div.innerHTML = `
                <div class="suggestion-main">
                    <span class="suggestion-code">${this.escapeHtml(product.code)}</span>
                    <span class="suggestion-name">${this.escapeHtml(product.name)}</span>
                </div>
                <div class="suggestion-details">
                    <span class="suggestion-stock ${stockClass}">${stockText}</span>
                    <span class="suggestion-price">$${this.formatMoney(product.sale_price)}</span>
                </div>
            `;

            div.addEventListener('click', () => {
                this.addProductDirectlyToCart(product, qty);
                input.value = '';
                this.posAutocompleteMatches = [];
                this.posAutocompleteIndex = -1;
                list.hidden = true;
                input.focus();
            });

            list.appendChild(div);
        });
    },

    handlePosEntryKeydown(e) {
        const list = document.getElementById('sale-autocomplete-list');
        const isDropdownOpen = list && !list.hidden && this.posAutocompleteMatches.length > 0;

        if (e.key === 'ArrowDown' && isDropdownOpen) {
            e.preventDefault();
            this.posAutocompleteIndex = (this.posAutocompleteIndex + 1) % this.posAutocompleteMatches.length;
            this.renderPosAutocomplete();
        } else if (e.key === 'ArrowUp' && isDropdownOpen) {
            e.preventDefault();
            this.posAutocompleteIndex = (this.posAutocompleteIndex - 1 + this.posAutocompleteMatches.length) % this.posAutocompleteMatches.length;
            this.renderPosAutocomplete();
        } else if (e.key === 'Escape' && isDropdownOpen) {
            e.preventDefault();
            list.hidden = true;
        } else if (e.key === 'Enter') {
            e.preventDefault();
            this.processPosEntrySubmit();
        }
    },

    async processPosEntrySubmit() {
        const input = document.getElementById('sale-item-description');
        const list = document.getElementById('sale-autocomplete-list');
        if (!input) return;

        const raw = input.value.trim();
        if (!raw) {
            if (this.getActiveTicket().items.length > 0) {
                this.openCheckoutModal();
            }
            return;
        }

        // Detectar folio de orden de reparación (ej. F-ABC123)
        if (/^F-[A-Z0-9]{4,}$/i.test(raw) && window.api?.orders?.getByFolio) {
            try {
                const order = await window.api.orders.getByFolio(raw.toUpperCase());
                if (order) {
                    if (list) list.hidden = true;
                    input.value = '';
                    this.addOrderToPosCart?.(order, true);
                    input.focus();
                    return;
                }
            } catch (_) {}
        }

        const { qty, term } = this.parsePosEntryQuery(raw);
        if (!term) return;

        if (!this.posInventoryCache.length) {
            await this.loadPosInventoryCache();
        }

        const lowerTerm = term.toLowerCase();

        let exactProduct = this.posInventoryCache.find(p => String(p.code || '').toLowerCase() === lowerTerm);
        if (!exactProduct) {
            try {
                const byCode = await window.api.inventory.getByCode(term);
                if (byCode) exactProduct = byCode;
            } catch (_) {}
        }

        if (exactProduct) {
            this.addProductDirectlyToCart(exactProduct, qty);
            input.value = '';
            this.posAutocompleteMatches = [];
            if (list) list.hidden = true;
            input.focus();
            return;
        }

        if (list && !list.hidden && this.posAutocompleteIndex >= 0 && this.posAutocompleteMatches[this.posAutocompleteIndex]) {
            this.addProductDirectlyToCart(this.posAutocompleteMatches[this.posAutocompleteIndex], qty);
            input.value = '';
            this.posAutocompleteMatches = [];
            list.hidden = true;
            input.focus();
            return;
        }

        const matches = this.posInventoryCache.filter(p =>
            String(p.code || '').toLowerCase().includes(lowerTerm) ||
            String(p.name || '').toLowerCase().includes(lowerTerm) ||
            String(p.description || '').toLowerCase().includes(lowerTerm)
        );

        if (matches.length === 1) {
            this.addProductDirectlyToCart(matches[0], qty);
            input.value = '';
            if (list) list.hidden = true;
            input.focus();
            return;
        }

        if (matches.length > 1) {
            if (list) list.hidden = true;
            this.openPosSearchModal(term);
            return;
        }

        if (list) list.hidden = true;
        this.openPosCommonModal(false, term, qty);
        input.value = '';
    },

    applyItemWholesalePricing(item, product) {
        const prod = product || (item.product_id ? this.posInventoryCache.find(p => p.id === item.product_id) : null);
        if (!prod) {
            const base = item.base_unit_price ?? item.unit_price;
            const gross = Math.round(item.quantity * item.unit_price * 100) / 100;
            item.discount = Math.min(Math.max(Number(item.discount) || 0, 0), gross);
            item.line_total = Math.round(Math.max(gross - item.discount, 0) * 100) / 100;
            item.base_unit_price = base;
            return;
        }

        const basePrice = item.manual_price ? item.unit_price : Math.max(Number(prod.sale_price) || 0, 0);
        const wPrice = Number(prod.wholesale_price) || 0;
        const wMin = Number(prod.wholesale_min_qty) || 0;

        if (!item.manual_price && wPrice > 0 && wMin > 0 && item.quantity >= wMin) {
            item.unit_price = wPrice;
            item.is_wholesale = true;
        } else if (!item.manual_price) {
            item.unit_price = basePrice;
            item.is_wholesale = false;
        }
        item.base_unit_price = basePrice;
        item.wholesale_price = wPrice;
        item.wholesale_min_qty = wMin;

        const gross = Math.round(item.quantity * item.unit_price * 100) / 100;
        item.discount = Math.min(Math.max(Number(item.discount) || 0, 0), gross);
        item.line_total = Math.round(Math.max(gross - item.discount, 0) * 100) / 100;
    },

    addProductDirectlyToCart(product, qty = 1) {
        if (!product) return;
        const quantity = Math.max(parseFloat(qty) || 1, 0.001);
        const ticket = this.getActiveTicket();

        const existingIndex = ticket.items.findIndex(item => item.product_id && item.product_id === product.id);
        if (existingIndex >= 0) {
            const existing = ticket.items[existingIndex];
            existing.quantity = Math.round((existing.quantity + quantity) * 1000) / 1000;
            existing.max_stock = product.stock;
            this.applyItemWholesalePricing(existing, product);
            this.posSelectedRowIndex = existingIndex;
        } else {
            const newItem = {
                product_id: product.id,
                code: product.code || '',
                description: product.name,
                quantity,
                unit_price: Math.max(Number(product.sale_price) || 0, 0),
                base_unit_price: Math.max(Number(product.sale_price) || 0, 0),
                discount: 0,
                line_total: 0,
                max_stock: product.stock,
                is_wholesale: false,
                manual_price: false
            };
            this.applyItemWholesalePricing(newItem, product);
            ticket.items.push(newItem);
            this.posSelectedRowIndex = ticket.items.length - 1;
        }

        if (product.stock <= 0) {
            this.playPosSound?.('error');
        } else {
            this.playPosSound?.('scan');
        }

        this.saleCart = ticket.items;
        this.savePosState();
        this.renderPosTickets();
        this.renderSaleCart();
    },

    addCustomItemToCart(description, quantity = 1, unitPrice = 0) {
        const desc = String(description || '').trim();
        const qty = parseFloat(quantity);
        const price = parseFloat(unitPrice);
        if (!desc || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) {
            return false;
        }

        const ticket = this.getActiveTicket();
        const existingIndex = ticket.items.findIndex(
            item => !item.product_id && !item.order_id && item.description.toLowerCase() === desc.toLowerCase() && Number(item.unit_price) === price
        );

        if (existingIndex >= 0) {
            const existing = ticket.items[existingIndex];
            existing.quantity = Math.round((existing.quantity + qty) * 1000) / 1000;
            this.applyItemWholesalePricing(existing, null);
            this.posSelectedRowIndex = existingIndex;
        } else {
            ticket.items.push({
                product_id: null,
                code: 'COMÚN',
                description: desc,
                quantity: qty,
                unit_price: price,
                base_unit_price: price,
                discount: 0,
                line_total: Math.round(qty * price * 100) / 100,
                max_stock: null
            });
            this.posSelectedRowIndex = ticket.items.length - 1;
        }

        this.playPosSound?.('scan');
        this.saleCart = ticket.items;
        this.savePosState();
        this.renderPosTickets();
        this.renderSaleCart();
        return true;
    },

    getSaleSubtotal() {
        const ticket = this.getActiveTicket();
        return ticket.items.reduce((sum, item) => sum + (Number(item.line_total) || 0), 0);
    },

    getSaleDiscount() {
        const input = document.getElementById('sale-discount');
        if (input) {
            const val = parseFloat(input.value);
            if (Number.isFinite(val)) return Math.max(val, 0);
        }
        return Math.max(Number(this.getActiveTicket().discount) || 0, 0);
    },

    getSaleTotal() {
        return Math.max(this.getSaleSubtotal() - this.getSaleDiscount(), 0);
    },

    resetSaleForm() {
        this.currentSale = null;
        this.initPos();
        this.clearActiveTicket(false);
    },

    updateSalePaymentFields() {
        const method = document.getElementById('sale-payment-method')?.value || 'Efectivo';
        const cashGroup = document.getElementById('sale-cash-received-group');
        const changeRow = document.getElementById('sale-change-row');
        const mixedBox = document.getElementById('pos-mixed-payments-box');
        const creditBox = document.getElementById('pos-credit-box');

        if (cashGroup) cashGroup.hidden = method !== 'Efectivo';
        if (changeRow) changeRow.hidden = method !== 'Efectivo';
        if (mixedBox) mixedBox.hidden = method !== 'Mixto';
        if (creditBox) creditBox.hidden = method !== 'Crédito';

        this.renderSaleCart();
        this.updateCheckoutModalDisplay();
        if (method === 'Mixto') this.updateMixedPaymentsRemaining();
        if (method === 'Crédito') this.updateCreditPreview?.();
    },

    selectPaymentMethod(method, focusCash = false) {
        const valid = ['Efectivo', 'Tarjeta', 'Transferencia', 'Mixto', 'Crédito'].includes(method) ? method : 'Efectivo';
        const selectEl = document.getElementById('sale-payment-method');
        if (selectEl) selectEl.value = valid;

        document.querySelectorAll('#pos-method-pills .pos-method-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.method === valid);
        });

        this.getActiveTicket().paymentMethod = valid;
        this.savePosState();
        this.updateSalePaymentFields();

        if (focusCash && valid === 'Efectivo') {
            const cashInput = document.getElementById('sale-cash-received');
            if (cashInput) {
                cashInput.focus();
                cashInput.select();
            }
        } else if (focusCash && valid === 'Mixto') {
            document.getElementById('pos-mixed-cash')?.focus();
        } else if (focusCash && valid === 'Crédito') {
            document.getElementById('pos-credit-customer-select')?.focus();
        }
    },

    applyCashBill(billValue) {
        const cashInput = document.getElementById('sale-cash-received');
        if (!cashInput) return;

        if (billValue === 'exact') {
            cashInput.value = this.getSaleTotal().toFixed(2);
        } else {
            const amount = parseFloat(billValue);
            if (Number.isFinite(amount)) {
                cashInput.value = amount.toFixed(2);
            }
        }
        this.syncActiveTicketFromForm();
        this.renderSaleCart();
        this.updateCheckoutModalDisplay();
        cashInput.focus();
    },

    applyQuickDiscount(expr) {
        const subtotal = this.getSaleSubtotal();
        const discEl = document.getElementById('sale-discount');
        if (!discEl) return;

        let nextDisc = 0;
        if (expr === 'round') {
            const floored = Math.floor(subtotal / 10) * 10;
            nextDisc = Math.max(Math.round((subtotal - floored) * 100) / 100, 0);
        } else if (String(expr).endsWith('%')) {
            const pct = parseFloat(expr) || 0;
            nextDisc = Math.round((subtotal * pct / 100) * 100) / 100;
        } else {
            nextDisc = Math.max(parseFloat(expr) || 0, 0);
        }

        discEl.value = nextDisc > 0 ? nextDisc.toFixed(2) : '';
        this.syncActiveTicketFromForm();
        this.renderSaleCart();
        this.updateCheckoutModalDisplay();
        this.updateMixedPaymentsRemaining();
        this.updateCreditPreview?.();
    },

    getMixedPaymentsBreakdown() {
        const cash = Math.max(0, parseFloat(document.getElementById('pos-mixed-cash')?.value) || 0);
        const card = Math.max(0, parseFloat(document.getElementById('pos-mixed-card')?.value) || 0);
        const transfer = Math.max(0, parseFloat(document.getElementById('pos-mixed-transfer')?.value) || 0);
        return [
            { method: 'Efectivo', amount: Math.round(cash * 100) / 100 },
            { method: 'Tarjeta', amount: Math.round(card * 100) / 100 },
            { method: 'Transferencia', amount: Math.round(transfer * 100) / 100 }
        ].filter(p => p.amount > 0);
    },

    updateMixedPaymentsRemaining() {
        const label = document.getElementById('pos-mixed-remaining');
        if (!label) return;
        const total = this.getSaleTotal();
        const paid = this.getMixedPaymentsBreakdown().reduce((s, p) => s + p.amount, 0);
        const diff = Math.round((total - paid) * 100) / 100;
        if (diff <= 0) {
            label.textContent = diff === 0 ? 'Cubierto Exacto' : `Cambio: $${this.formatMoney(Math.abs(diff))}`;
            label.classList.add('is-ok');
        } else {
            label.textContent = `Faltan: $${this.formatMoney(diff)}`;
            label.classList.remove('is-ok');
        }
    },

    fillMixedRemaining(targetId) {
        const target = document.getElementById(targetId);
        if (!target) return;
        const total = this.getSaleTotal();
        const currentTarget = Math.max(0, parseFloat(target.value) || 0);
        const othersSum = this.getMixedPaymentsBreakdown().reduce((s, p) => s + p.amount, 0) - currentTarget;
        const rem = Math.max(Math.round((total - othersSum) * 100) / 100, 0);
        target.value = rem.toFixed(2);
        this.updateMixedPaymentsRemaining();
    },

    addSaleCartItem() {
        const descInput = document.getElementById('pos-common-description');
        const qtyInput = document.getElementById('sale-item-quantity');
        const priceInput = document.getElementById('sale-item-price');
        const saveQuickCb = document.getElementById('pos-common-save-quick');

        const description = descInput?.value.trim() || '';
        const quantity = parseFloat(qtyInput?.value);
        const price = parseFloat(priceInput?.value);

        if (!description || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price < 0) {
            alert('Ingresa descripción, cantidad y precio válidos.');
            return;
        }

        this.addCustomItemToCart(description, quantity, price);

        if (saveQuickCb?.checked) {
            this.posCustomButtons.push({
                id: `c_${Date.now()}`,
                description,
                price
            });
            this.savePosCustomButtons();
            this.posQuickTab = 'custom';
            this.renderPosQuickPanel();
        }

        this.closePosCommonModal();
    },

    removeSaleCartItem(index) {
        const ticket = this.getActiveTicket();
        if (index < 0 || index >= ticket.items.length) return;
        ticket.items.splice(index, 1);
        if (this.posSelectedRowIndex >= ticket.items.length) {
            this.posSelectedRowIndex = ticket.items.length - 1;
        }
        this.saleCart = ticket.items;
        this.savePosState();
        this.renderPosTickets();
        this.renderSaleCart();
    },

    updateCartItemQty(index, newQty) {
        const ticket = this.getActiveTicket();
        const item = ticket.items[index];
        if (!item) return;

        const parsed = parseFloat(newQty);
        if (!Number.isFinite(parsed) || parsed <= 0) {
            this.removeSaleCartItem(index);
            return;
        }

        item.quantity = Math.round(parsed * 1000) / 1000;
        this.applyItemWholesalePricing(item, null);
        this.savePosState();
        this.renderPosTickets();
        this.renderSaleCart();
    },

    stepCartItemQty(index, delta) {
        const ticket = this.getActiveTicket();
        const item = ticket.items[index];
        if (!item) return;
        const nextQty = Math.round((item.quantity + delta) * 1000) / 1000;
        if (nextQty <= 0) {
            this.removeSaleCartItem(index);
        } else {
            this.updateCartItemQty(index, nextQty);
        }
    },

    startInlinePriceEdit(index, cellEl) {
        const ticket = this.getActiveTicket();
        const item = ticket.items[index];
        if (!item || !cellEl) return;

        const input = document.createElement('input');
        input.type = 'number';
        input.step = '0.5';
        input.min = '0';
        input.value = String(item.unit_price);
        input.className = 'pos-qty-input';
        input.style.width = '84px';
        input.style.border = '1px solid var(--primary-color)';
        input.style.borderRadius = '4px';

        cellEl.innerHTML = '';
        cellEl.appendChild(input);
        input.focus();
        input.select();

        let committed = false;
        const commit = () => {
            if (committed) return;
            committed = true;
            const parsed = parseFloat(input.value);
            if (Number.isFinite(parsed) && parsed >= 0) {
                item.unit_price = Math.round(parsed * 100) / 100;
                item.manual_price = true;
                item.is_wholesale = false;
                this.applyItemWholesalePricing(item, null);
                this.savePosState();
            }
            this.renderSaleCart();
        };

        input.addEventListener('blur', commit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                commit();
                this.focusPosEntry();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                committed = true;
                this.renderSaleCart();
                this.focusPosEntry();
            }
        });
    },

    startInlineDiscountEdit(index, cellEl) {
        const ticket = this.getActiveTicket();
        const item = ticket.items[index];
        if (!item || !cellEl) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.value = item.discount ? String(item.discount) : '';
        input.placeholder = '$ o %';
        input.className = 'pos-qty-input';
        input.style.width = '70px';
        input.style.border = '1px solid var(--primary-color)';
        input.style.borderRadius = '4px';

        cellEl.innerHTML = '';
        cellEl.appendChild(input);
        input.focus();
        input.select();

        let committed = false;
        const commit = () => {
            if (committed) return;
            committed = true;
            const raw = input.value.trim();
            const gross = Math.round(item.quantity * item.unit_price * 100) / 100;
            let disc = 0;
            if (raw.endsWith('%')) {
                const pct = parseFloat(raw) || 0;
                disc = Math.round((gross * pct / 100) * 100) / 100;
            } else {
                disc = parseFloat(raw) || 0;
            }
            item.discount = Math.min(Math.max(disc, 0), gross);
            this.applyItemWholesalePricing(item, null);
            this.savePosState();
            this.renderSaleCart();
        };

        input.addEventListener('blur', commit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                commit();
                this.focusPosEntry();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                committed = true;
                this.renderSaleCart();
                this.focusPosEntry();
            }
        });
    },

    renderSaleCart() {
        const tbody = document.getElementById('sale-cart-tbody');
        if (!tbody) return;

        const ticket = this.getActiveTicket();
        const items = ticket.items || [];
        const emptyEl = document.getElementById('pos-cart-empty');
        if (emptyEl) emptyEl.hidden = items.length > 0;

        tbody.innerHTML = '';

        const subtotal = this.getSaleSubtotal();
        const discount = this.getSaleDiscount();
        const total = this.getSaleTotal();
        const itemsCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

        const cashInput = document.getElementById('sale-cash-received');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const change = Math.max(cashReceived - total, 0);

        const itemsCountEl = document.getElementById('pos-items-count');
        const subtotalEl = document.getElementById('sale-subtotal');
        const discountEl = document.getElementById('sale-discount-display');
        const totalEl = document.getElementById('sale-total');
        const changeEl = document.getElementById('sale-change');

        if (itemsCountEl) itemsCountEl.textContent = String(Math.round(itemsCount * 1000) / 1000);
        if (subtotalEl) subtotalEl.textContent = this.formatMoney(subtotal);
        if (discountEl) discountEl.textContent = this.formatMoney(discount);
        if (totalEl) totalEl.textContent = this.formatMoney(total);
        if (changeEl) changeEl.textContent = this.formatMoney(change);

        items.forEach((item, index) => {
            const row = document.createElement('tr');
            if (index === this.posSelectedRowIndex) {
                row.classList.add('is-selected');
            }

            let stockHtml = '<span class="pos-stock-pill free">Libre</span>';
            if (item.order_id) {
                stockHtml = '<span class="pos-stock-pill ok">Taller</span>';
            } else if (item.product_id) {
                const cached = this.posInventoryCache.find(p => p.id === item.product_id);
                const stockVal = cached ? cached.stock : item.max_stock;
                if (typeof stockVal === 'number') {
                    if (stockVal <= 0 || item.quantity > stockVal) {
                        stockHtml = `<span class="pos-stock-pill out">Disp: ${stockVal}</span>`;
                    } else if (cached && stockVal <= cached.min_stock) {
                        stockHtml = `<span class="pos-stock-pill warn">Disp: ${stockVal}</span>`;
                    } else {
                        stockHtml = `<span class="pos-stock-pill ok">Disp: ${stockVal}</span>`;
                    }
                }
            }

            const badgesHtml = [
                item.is_wholesale ? '<span class="pos-badge-mini">Mayoreo</span>' : '',
                item.order_id ? '<span class="pos-badge-mini pos-badge-mini--order">Orden Taller</span>' : ''
            ].join('');

            const discAmt = Number(item.discount) || 0;

            row.innerHTML = `
                <td class="pos-cart-code">${this.escapeHtml(item.code || (item.product_id ? `#${item.product_id}` : 'COMÚN'))}</td>
                <td class="pos-cart-desc">${this.escapeHtml(item.description)}${badgesHtml}</td>
                <td class="pos-cart-price-cell">
                    <button type="button" class="pos-cart-price-btn" title="Clic para editar precio">$${this.formatMoney(item.unit_price)}</button>
                </td>
                <td>
                    <div class="pos-qty-control">
                        <button type="button" class="pos-qty-btn pos-qty-dec" aria-label="Disminuir cantidad">−</button>
                        <input type="number" step="1" min="0.001" class="pos-qty-input" value="${item.quantity}" aria-label="Cantidad">
                        <button type="button" class="pos-qty-btn pos-qty-inc" aria-label="Aumentar cantidad">+</button>
                    </div>
                </td>
                <td class="pos-cart-discount-cell">
                    <button type="button" class="pos-cart-price-btn" title="Clic para descuento ($ o %)">${discAmt > 0 ? `-$${this.formatMoney(discAmt)}` : '$0'}</button>
                </td>
                <td class="pos-cart-subtotal">$${this.formatMoney(item.line_total)}</td>
                <td>${stockHtml}</td>
                <td style="text-align: center;">
                    <button type="button" class="pos-cart-remove" title="Quitar artículo"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;

            row.addEventListener('click', (e) => {
                if (e.target.closest('button') || e.target.closest('input')) return;
                this.posSelectedRowIndex = index;
                tbody.querySelectorAll('tr').forEach((tr, i) => tr.classList.toggle('is-selected', i === index));
            });

            const priceCell = row.querySelector('.pos-cart-price-cell');
            priceCell?.querySelector('.pos-cart-price-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.startInlinePriceEdit(index, priceCell);
            });

            const discCell = row.querySelector('.pos-cart-discount-cell');
            discCell?.querySelector('.pos-cart-price-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.startInlineDiscountEdit(index, discCell);
            });

            row.querySelector('.pos-qty-dec')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.stepCartItemQty(index, -1);
            });

            row.querySelector('.pos-qty-inc')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.stepCartItemQty(index, 1);
            });

            const qtyInput = row.querySelector('.pos-qty-input');
            qtyInput?.addEventListener('change', () => {
                this.updateCartItemQty(index, qtyInput.value);
            });
            qtyInput?.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.updateCartItemQty(index, qtyInput.value);
                    this.focusPosEntry();
                }
            });

            row.querySelector('.pos-cart-remove')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeSaleCartItem(index);
            });

            tbody.appendChild(row);
        });

        this.broadcastCustomerDisplay?.('cart');
    },

    renderPosQuickPanel() {
        const invTab = document.getElementById('pos-quick-tab-inventory');
        const customTab = document.getElementById('pos-quick-tab-custom');
        const catBar = document.getElementById('pos-quick-categories');
        const grid = document.getElementById('pos-quick-grid');
        if (!grid) return;

        if (invTab) invTab.classList.toggle('active', this.posQuickTab === 'inventory');
        if (customTab) customTab.classList.toggle('active', this.posQuickTab === 'custom');

        if (this.posQuickTab === 'custom') {
            if (catBar) catBar.hidden = true;
            grid.innerHTML = '';

            if (!this.posCustomButtons.length) {
                grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 16px;">Sin botones rápidos. Usa "+ Botón rápido".</p>';
                return;
            }

            this.posCustomButtons.forEach((btnData, idx) => {
                const tile = document.createElement('button');
                tile.type = 'button';
                tile.className = 'pos-quick-tile';
                tile.innerHTML = `
                    <span class="pos-quick-tile-title">${this.escapeHtml(btnData.description)}</span>
                    <div class="pos-quick-tile-meta">
                        <span class="pos-quick-tile-price">$${this.formatMoney(btnData.price)}</span>
                        <span class="pos-quick-tile-stock">Rápido</span>
                    </div>
                    <span class="pos-quick-tile-del" title="Eliminar botón rápido" role="button" tabindex="-1">×</span>
                `;
                tile.addEventListener('click', (e) => {
                    if (e.target.closest('.pos-quick-tile-del')) {
                        e.stopPropagation();
                        this.posCustomButtons.splice(idx, 1);
                        this.savePosCustomButtons();
                        this.renderPosQuickPanel();
                        return;
                    }
                    this.addCustomItemToCart(btnData.description, 1, btnData.price);
                    this.focusPosEntry();
                });
                grid.appendChild(tile);
            });
            return;
        }

        const categories = Array.from(new Set(this.posInventoryCache.map(p => p.category).filter(Boolean)));
        if (catBar) {
            catBar.hidden = false;
            catBar.innerHTML = '';
            const allBtn = document.createElement('button');
            allBtn.type = 'button';
            allBtn.className = `pos-cat-pill${!this.posQuickCategory ? ' active' : ''}`;
            allBtn.textContent = 'Todos';
            allBtn.addEventListener('click', () => {
                this.posQuickCategory = '';
                this.renderPosQuickPanel();
            });
            catBar.appendChild(allBtn);

            categories.forEach(cat => {
                const pill = document.createElement('button');
                pill.type = 'button';
                pill.className = `pos-cat-pill${this.posQuickCategory === cat ? ' active' : ''}`;
                pill.textContent = cat;
                pill.addEventListener('click', () => {
                    this.posQuickCategory = cat;
                    this.renderPosQuickPanel();
                });
                catBar.appendChild(pill);
            });
        }

        let products = [...this.posInventoryCache];
        if (this.posQuickCategory) {
            products = products.filter(p => p.category === this.posQuickCategory);
        }
        products.sort((a, b) => {
            const aHas = a.stock > 0 ? 0 : 1;
            const bHas = b.stock > 0 ? 0 : 1;
            if (aHas !== bHas) return aHas - bHas;
            return String(a.name || '').localeCompare(String(b.name || ''));
        });

        grid.innerHTML = '';
        if (!products.length) {
            grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 16px;">No hay productos en esta categoría.</p>';
            return;
        }

        products.slice(0, 40).forEach(product => {
            const tile = document.createElement('button');
            tile.type = 'button';
            tile.className = `pos-quick-tile${product.stock <= 0 ? ' is-out' : ''}`;
            tile.title = `${product.code} - ${product.name}`;
            tile.innerHTML = `
                <span class="pos-quick-tile-title">${this.escapeHtml(product.name)}</span>
                <div class="pos-quick-tile-meta">
                    <span class="pos-quick-tile-price">$${this.formatMoney(product.sale_price)}</span>
                    <span class="pos-quick-tile-stock">${product.stock <= 0 ? 'Agotado' : `Disp: ${product.stock}`}</span>
                </div>
            `;
            tile.addEventListener('click', () => {
                this.addProductDirectlyToCart(product, 1);
                this.focusPosEntry();
            });
            grid.appendChild(tile);
        });
    },

    isAnyPosModalOpen() {
        const ids = [
            'pos-checkout-modal',
            'pos-search-modal',
            'pos-common-modal',
            'pos-price-check-modal',
            'pos-shift-modal',
            'pos-return-modal',
            'pos-order-charge-modal',
            'pos-customers-modal',
            'pos-customer-display-modal'
        ];
        return ids.some(id => {
            const el = document.getElementById(id);
            return Boolean(el && !el.hidden);
        });
    },

    closeActivePosModal() {
        const map = [
            ['pos-checkout-modal', () => this.closeCheckoutModal()],
            ['pos-search-modal', () => this.closePosSearchModal()],
            ['pos-common-modal', () => this.closePosCommonModal()],
            ['pos-price-check-modal', () => this.closeExtraPosModal('price-check')],
            ['pos-shift-modal', () => this.closeExtraPosModal('shift')],
            ['pos-return-modal', () => this.closeExtraPosModal('return')],
            ['pos-order-charge-modal', () => this.closeExtraPosModal('order-charge')],
            ['pos-customers-modal', () => this.closeExtraPosModal('customers')],
            ['pos-customer-display-modal', () => this.closeExtraPosModal('customer-display')]
        ];
        for (const [id, fn] of map) {
            const el = document.getElementById(id);
            if (el && !el.hidden) {
                fn();
                return true;
            }
        }
        return false;
    },

    openCheckoutModal() {
        const ticket = this.getActiveTicket();
        if (!ticket.items.length) {
            this.playPosSound?.('error');
            alert('Agrega al menos un artículo al ticket antes de cobrar.');
            this.focusPosEntry();
            return;
        }

        const modal = document.getElementById('pos-checkout-modal');
        if (!modal) return;

        this.populateCreditCustomerSelect?.();
        this.syncFormFromActiveTicket();
        const total = this.getSaleTotal();
        const method = document.getElementById('sale-payment-method')?.value || 'Efectivo';
        const cashInput = document.getElementById('sale-cash-received');
        if (method === 'Efectivo' && cashInput && !cashInput.value) {
            cashInput.value = total.toFixed(2);
        }

        ['pos-mixed-cash', 'pos-mixed-card', 'pos-mixed-transfer', 'pos-credit-advance'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });

        this.updateCheckoutModalDisplay();
        this.updateMixedPaymentsRemaining();
        this.updateCreditPreview?.();
        modal.hidden = false;

        requestAnimationFrame(() => {
            if (method === 'Efectivo' && cashInput) {
                cashInput.focus();
                cashInput.select();
            } else {
                document.getElementById('btn-complete-sale')?.focus();
            }
        });
    },

    closeCheckoutModal() {
        const modal = document.getElementById('pos-checkout-modal');
        if (modal) modal.hidden = true;
        this.focusPosEntry();
    },

    updateCheckoutModalDisplay() {
        const total = this.getSaleTotal();
        const ticket = this.getActiveTicket();
        const count = ticket.items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);

        const totalEl = document.getElementById('pos-checkout-total');
        const itemsLabel = document.getElementById('pos-checkout-items-label');
        if (totalEl) totalEl.textContent = this.formatMoney(total);
        if (itemsLabel) itemsLabel.textContent = `${Math.round(count * 1000) / 1000} artículo(s)`;

        const cashInput = document.getElementById('sale-cash-received');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const changeRow = document.getElementById('sale-change-row');
        const changeEl = document.getElementById('sale-change');
        const diff = cashReceived - total;

        if (changeEl) {
            changeEl.textContent = this.formatMoney(Math.max(diff, 0));
        }
        if (changeRow) {
            changeRow.classList.toggle('is-short', diff < 0);
        }
    },

    async openPosSearchModal(initialQuery = '') {
        const modal = document.getElementById('pos-search-modal');
        const input = document.getElementById('pos-search-modal-input');
        if (!modal || !input) return;

        if (!this.posInventoryCache.length) {
            await this.loadPosInventoryCache();
        }

        input.value = initialQuery;
        this.posSearchHighlightIndex = 0;
        this.renderPosSearchResults(initialQuery);
        modal.hidden = false;

        requestAnimationFrame(() => {
            input.focus();
            input.select();
        });
    },

    closePosSearchModal() {
        const modal = document.getElementById('pos-search-modal');
        if (modal) modal.hidden = true;
        this.focusPosEntry();
    },

    renderPosSearchResults(query = '') {
        const tbody = document.getElementById('pos-search-modal-tbody');
        if (!tbody) return;

        const q = String(query || '').trim().toLowerCase();
        const matches = !q
            ? this.posInventoryCache.slice(0, 60)
            : this.posInventoryCache.filter(p =>
                String(p.code || '').toLowerCase().includes(q) ||
                String(p.name || '').toLowerCase().includes(q) ||
                String(p.category || '').toLowerCase().includes(q) ||
                String(p.description || '').toLowerCase().includes(q)
            ).slice(0, 60);

        this.posSearchMatches = matches;
        if (this.posSearchHighlightIndex >= matches.length) {
            this.posSearchHighlightIndex = Math.max(0, matches.length - 1);
        }

        tbody.innerHTML = '';
        if (!matches.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 20px;">No se encontraron productos</td></tr>';
            return;
        }

        matches.forEach((product, idx) => {
            const tr = document.createElement('tr');
            if (idx === this.posSearchHighlightIndex) {
                tr.classList.add('is-highlighted');
            }
            const stockBadge = product.stock <= 0
                ? `<span class="pos-stock-pill out">Agotado</span>`
                : (product.stock <= product.min_stock
                    ? `<span class="pos-stock-pill warn">${product.stock}</span>`
                    : `<span class="pos-stock-pill ok">${product.stock}</span>`);

            tr.innerHTML = `
                <td>${this.escapeHtml(product.code)}</td>
                <td>${this.escapeHtml(product.name)}</td>
                <td>${this.escapeHtml(product.category || '--')}</td>
                <td>${stockBadge}</td>
                <td><strong>$${this.formatMoney(product.sale_price)}</strong></td>
                <td><button type="button" class="btn btn-sm btn-primary"><i class="fa-solid fa-plus"></i></button></td>
            `;

            tr.addEventListener('click', () => {
                this.addProductDirectlyToCart(product, 1);
                this.closePosSearchModal();
            });
            tbody.appendChild(tr);
        });
    },

    openPosCommonModal(presetSaveQuick = false, presetDesc = '', presetQty = 1) {
        const modal = document.getElementById('pos-common-modal');
        const descInput = document.getElementById('pos-common-description');
        const qtyInput = document.getElementById('sale-item-quantity');
        const priceInput = document.getElementById('sale-item-price');
        const saveCb = document.getElementById('pos-common-save-quick');
        if (!modal) return;

        if (descInput) descInput.value = presetDesc || '';
        if (qtyInput) qtyInput.value = String(presetQty || 1);
        if (priceInput) priceInput.value = '';
        if (saveCb) saveCb.checked = !!presetSaveQuick;

        modal.hidden = false;
        requestAnimationFrame(() => {
            if (presetDesc && priceInput) {
                priceInput.focus();
                priceInput.select();
            } else if (descInput) {
                descInput.focus();
                descInput.select();
            }
        });
    },

    closePosCommonModal() {
        const modal = document.getElementById('pos-common-modal');
        if (modal) modal.hidden = true;
        this.focusPosEntry();
    },

    handlePosGridShortcutKey(e) {
        const ticket = this.getActiveTicket();
        if (!ticket.items.length) return false;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.posSelectedRowIndex = Math.min(this.posSelectedRowIndex + 1, ticket.items.length - 1);
            this.renderSaleCart();
            return true;
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.posSelectedRowIndex = this.posSelectedRowIndex <= 0 ? 0 : this.posSelectedRowIndex - 1;
            this.renderSaleCart();
            return true;
        }
        if (this.posSelectedRowIndex >= 0 && this.posSelectedRowIndex < ticket.items.length) {
            if (e.key === '+' || e.key === '=') {
                e.preventDefault();
                this.stepCartItemQty(this.posSelectedRowIndex, 1);
                return true;
            }
            if (e.key === '-') {
                e.preventDefault();
                this.stepCartItemQty(this.posSelectedRowIndex, -1);
                return true;
            }
            if (e.key === 'Delete') {
                e.preventDefault();
                this.removeSaleCartItem(this.posSelectedRowIndex);
                return true;
            }
        }
        return false;
    },

    showLastSaleBanner(sale, extraNote = '') {
        const bar = document.getElementById('pos-last-sale-bar');
        const summary = document.getElementById('pos-last-sale-summary');
        if (!bar || !summary || !sale) return;

        let text = `Venta ${sale.folio} cobrada por $${this.formatMoney(sale.total)}`;
        if (sale.payment_method === 'Efectivo' && sale.change_amount != null) {
            text += ` · Cambio: $${this.formatMoney(sale.change_amount)}`;
        } else if (Number(sale.credit_balance) > 0) {
            text += ` · Saldo fiado: $${this.formatMoney(sale.credit_balance)}`;
        }
        if (extraNote) {
            text += ` · ${extraNote}`;
        }
        summary.textContent = text;
        bar.hidden = false;
    },

    async loadSales() {
        const searchInput = document.getElementById('sales-search-input');
        const statusFilter = document.getElementById('sales-status-filter');
        const search = searchInput?.value || '';
        const status = statusFilter?.value || '';

        const limit = this.salesPerPage || 50;
        const offset = ((this.currentSalesPage || 1) - 1) * limit;

        const result = await window.api.sales.list({ search, status, limit, offset });
        const tbody = document.getElementById('sales-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        (result.data || []).forEach(sale => {
            const tr = document.createElement('tr');
            const statusClass = sale.status === 'Cancelada' ? 'badge-danger' : 'badge-success';
            tr.innerHTML = `
                <td><strong>${this.escapeHtml(sale.folio)}</strong></td>
                <td>${this.formatDateTimeShort(sale.created_at)}</td>
                <td>${this.escapeHtml(sale.customer_name || 'Público general')}</td>
                <td>$${this.formatMoney(sale.total)}</td>
                <td><span class="badge badge-secondary">${this.escapeHtml(sale.payment_method)}</span></td>
                <td><span class="badge ${statusClass}">${this.escapeHtml(sale.status)}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" title="Ver detalle"><i class="fa-solid fa-eye"></i></button>
                </td>
            `;
            tr.querySelector('button').addEventListener('click', () => this.loadSaleDetail(sale.id));
            tbody.appendChild(tr);
        });

        this.renderSalePagination(result.total || 0);
    },

    renderSalePagination(total) {
        const container = document.getElementById('sales-pagination');
        if (!container) return;
        container.innerHTML = '';

        const limit = this.salesPerPage || 50;
        const totalPages = Math.ceil(total / limit) || 1;
        const currentPage = this.currentSalesPage || 1;

        if (total === 0) {
            container.innerHTML = '<span class="text-muted" style="margin: 0 10px;">No hay registros</span>';
            return;
        }

        const btnPrev = document.createElement('button');
        btnPrev.className = 'btn btn-sm btn-secondary';
        btnPrev.innerHTML = '<i class="fa-solid fa-chevron-left"></i> Anterior';
        btnPrev.disabled = currentPage <= 1;
        btnPrev.onclick = () => {
            this.currentSalesPage--;
            this.loadSales();
        };

        const spanInfo = document.createElement('span');
        spanInfo.className = 'pagination-info';
        spanInfo.style.margin = '0 15px';
        spanInfo.style.fontWeight = '500';
        spanInfo.textContent = `Página ${currentPage} de ${totalPages} (${total} en total)`;

        const btnNext = document.createElement('button');
        btnNext.className = 'btn btn-sm btn-secondary';
        btnNext.innerHTML = 'Siguiente <i class="fa-solid fa-chevron-right"></i>';
        btnNext.disabled = currentPage >= totalPages;
        btnNext.onclick = () => {
            this.currentSalesPage++;
            this.loadSales();
        };

        container.appendChild(btnPrev);
        container.appendChild(spanInfo);
        container.appendChild(btnNext);
    },

    async completeSale({ printTicket = false, printMode = null } = {}) {
        const ticket = this.getActiveTicket();
        if (!ticket.items.length) {
            alert('El carrito está vacío.');
            return;
        }

        const total = this.getSaleTotal();
        const method = document.getElementById('sale-payment-method')?.value || 'Efectivo';
        const cashInput = document.getElementById('sale-cash-received');
        let cashReceived = parseFloat(cashInput?.value) || 0;
        let payments = null;
        let customerId = document.getElementById('sale-customer-id')?.value
            ? Number(document.getElementById('sale-customer-id').value)
            : null;

        if (method === 'Efectivo' && cashReceived < total) {
            this.playPosSound?.('error');
            alert('El efectivo recibido es menor que el total de la venta.');
            cashInput?.focus();
            cashInput?.select();
            return;
        }

        if (method === 'Mixto') {
            payments = this.getMixedPaymentsBreakdown();
            const sumPaid = payments.reduce((s, p) => s + p.amount, 0);
            if (!payments.length || sumPaid + 0.001 < total) {
                this.playPosSound?.('error');
                alert(`El pago mixto ($${this.formatMoney(sumPaid)}) debe cubrir el total ($${this.formatMoney(total)}).`);
                return;
            }
        }

        if (method === 'Crédito') {
            const creditCustId = document.getElementById('pos-credit-customer-select')?.value;
            customerId = creditCustId ? Number(creditCustId) : customerId;
            if (!customerId) {
                this.playPosSound?.('error');
                alert('Para ventas a crédito debes seleccionar un cliente.');
                document.getElementById('pos-credit-customer-select')?.focus();
                return;
            }
            cashReceived = Math.max(0, parseFloat(document.getElementById('pos-credit-advance')?.value) || 0);
        }

        const data = {
            customer_id: customerId,
            customer_name: document.getElementById('sale-customer-name')?.value.trim() || null,
            customer_phone: document.getElementById('sale-customer-phone')?.value.trim() || null,
            note: document.getElementById('sale-note')?.value.trim() || null,
            payment_method: method,
            payments,
            discount: this.getSaleDiscount(),
            cash_received: method === 'Efectivo' || method === 'Crédito' ? cashReceived : null,
            items: ticket.items.map(({ product_id, order_id, deliver_order, description, quantity, unit_price, discount, line_total }) => ({
                product_id,
                order_id: order_id || null,
                deliver_order: Boolean(deliver_order),
                description,
                quantity,
                unit_price,
                discount: Number(discount) || 0,
                line_total
            }))
        };

        try {
            const sale = await window.api.sales.create(data);
            this.lastCompletedSale = sale;

            this.playPosSound?.('sale');
            this.broadcastCustomerDisplay?.('completed', {
                folio: sale.folio,
                total: sale.total,
                change_amount: sale.change_amount
            });

            const resolvedMode = printMode || (printTicket ? 'pdf' : null);
            const autoPrint = Boolean(this.currentAppSettings?.ticket_auto_print);
            const ticketFormat = this.currentAppSettings?.ticket_format || 'a4';

            if (resolvedMode === 'thermal' || (resolvedMode === 'auto' && autoPrint && (ticketFormat === 'thermal80' || ticketFormat === 'thermal58')) || (!resolvedMode && autoPrint && (ticketFormat === 'thermal80' || ticketFormat === 'thermal58'))) {
                const isAutoThermal = resolvedMode !== 'thermal';
                window.api.sales.printThermal?.(sale, { format: ticketFormat, auto: isAutoThermal })
                    .then((res) => {
                        if (res && res.skipped) {
                            this.showLastSaleBanner(sale, 'Sin impresora térmica (saltada)');
                        }
                    })
                    .catch((err) => {
                        if (isAutoThermal) {
                            console.warn('Impresión térmica automática omitida:', err);
                            this.showLastSaleBanner(sale, 'Térmica omitida');
                        } else {
                            alert('Venta cobrada, pero falló impresión térmica: ' + err.message);
                        }
                    });
            } else if (resolvedMode === 'pdf' || (autoPrint && resolvedMode !== null)) {
                window.api.sales.generateTicket(sale, { format: ticketFormat }).catch((err) => {
                    alert('Venta cobrada, pero no se pudo generar el ticket: ' + err.message);
                });
            }

            const modal = document.getElementById('pos-checkout-modal');
            if (modal) modal.hidden = true;

            if (this.posTickets.length > 1) {
                const idx = this.posTickets.findIndex(t => t.id === ticket.id);
                this.posTickets.splice(idx, 1);
                const nextTicket = this.posTickets[Math.max(0, idx - 1)] || this.posTickets[0];
                this.activeTicketId = nextTicket.id;
                this.posSelectedRowIndex = -1;
                this.savePosState();
                this.syncFormFromActiveTicket();
                this.renderPosTickets();
                this.renderSaleCart();
            } else {
                this.clearActiveTicket(false);
            }

            this.showLastSaleBanner(sale);
            this.loadPosInventoryCache().catch(() => {});
            this.loadCustomersCache?.().catch(() => {});
            this.refreshShiftBadge?.().catch(() => {});
            this.loadSales().catch(() => {});
            this.focusPosEntry();
        } catch (e) {
            this.playPosSound?.('error');
            alert('No se pudo registrar la venta: ' + e.message);
        }
    },

    async loadSaleDetail(id) {
        try {
            this.currentSale = await window.api.sales.get(id);
            this.renderSaleDetail();
            this.showView('sale-detail');
        } catch (e) {
            console.error('Error loading sale detail:', e);
            alert('No se pudo cargar el detalle de la venta: ' + e.message);
        }
    },

    renderSaleDetail() {
        if (!this.currentSale) return;

        const sale = this.currentSale;
        const isCanceled = sale.status === 'Cancelada';

        document.getElementById('sale-detail-folio').textContent = `Venta ${sale.folio}`;

        const badge = document.getElementById('sale-detail-status');
        badge.textContent = sale.status;
        badge.className = `badge ${isCanceled ? 'badge-danger' : 'badge-success'}`;

        document.getElementById('sale-detail-customer').textContent = sale.customer_name || '--';
        document.getElementById('sale-detail-phone').textContent = sale.customer_phone || '--';
        document.getElementById('sale-detail-date').textContent = this.formatDateTimeShort(sale.created_at);
        document.getElementById('sale-detail-payment').textContent = sale.payment_method;
        document.getElementById('sale-detail-note').textContent = sale.note || 'Sin observaciones';

        document.getElementById('sale-detail-subtotal').textContent = this.formatMoney(sale.subtotal);
        document.getElementById('sale-detail-discount').textContent = this.formatMoney(sale.discount);
        document.getElementById('sale-detail-total').textContent = this.formatMoney(sale.total);
        document.getElementById('sale-detail-received').textContent = sale.cash_received == null ? '--' : this.formatMoney(sale.cash_received);
        document.getElementById('sale-detail-change').textContent = sale.change_amount == null ? '--' : this.formatMoney(sale.change_amount);

        const paymentsCard = document.getElementById('sale-detail-payments-card');
        const paymentsList = document.getElementById('sale-detail-payments-list');
        if (paymentsCard && paymentsList) {
            const pays = sale.payments || [];
            paymentsCard.hidden = pays.length === 0 && !(Number(sale.credit_balance) > 0);
            paymentsList.innerHTML = pays.map(p => `
                <div class="pos-shift-summary-row">
                    <span>${this.escapeHtml(p.method)}</span>
                    <strong>$${this.formatMoney(p.amount)}</strong>
                </div>
            `).join('') + (Number(sale.credit_balance) > 0 ? `
                <div class="pos-shift-summary-row" style="color:var(--danger);">
                    <span>Saldo pendiente a crédito</span>
                    <strong>$${this.formatMoney(sale.credit_balance)}</strong>
                </div>
            ` : '');
        }

        const returnsCard = document.getElementById('sale-detail-returns-card');
        const returnsList = document.getElementById('sale-detail-returns-list');
        if (returnsCard && returnsList) {
            const rets = sale.returns || [];
            returnsCard.hidden = rets.length === 0;
            returnsList.innerHTML = rets.map(r => `
                <div class="payment-row">
                    <div>
                        <span>${this.escapeHtml(r.folio)} · ${this.formatDateTimeShort(r.created_at)}</span>
                        <small>${this.escapeHtml(r.reason || '')} (${r.restock ? 'Reintegrado a stock' : 'Sin reintegro'})</small>
                        <small>${(r.items || []).map(ri => `${ri.quantity}x ${this.escapeHtml(ri.description)}`).join(', ')}</small>
                    </div>
                    <strong style="color:var(--danger);">-$${this.formatMoney(r.total_refund)}</strong>
                </div>
            `).join('');
        }

        const cancelSection = document.getElementById('sale-cancel-reason-line');
        if (cancelSection) {
            cancelSection.hidden = !isCanceled;
            if (isCanceled) {
                document.getElementById('sale-detail-cancel-reason').textContent = sale.cancellation_reason || sale.cancel_reason || 'Sin motivo especificado';
            }
        }

        const btnCancel = document.getElementById('btn-cancel-sale');
        if (btnCancel) btnCancel.hidden = isCanceled;

        const btnReturn = document.getElementById('btn-sale-partial-return');
        if (btnReturn) btnReturn.hidden = isCanceled;

        this.hideSaleNoteEditBox();

        const tbody = document.getElementById('sale-detail-items');
        if (!tbody) return;

        tbody.innerHTML = '';
        sale.items.forEach(item => {
            const tr = document.createElement('tr');
            const discNote = Number(item.discount) > 0 ? ` <small style="color:var(--warning);">(-$${this.formatMoney(item.discount)})</small>` : '';
            tr.innerHTML = `
                <td>${this.escapeHtml(item.description)}${discNote}</td>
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

    async printCurrentSaleThermal() {
        if (!this.currentSale || !window.api?.sales?.printThermal) return;
        try {
            const format = this.currentAppSettings?.ticket_format === 'thermal58' ? 'thermal58' : 'thermal80';
            const res = await window.api.sales.printThermal(this.currentSale, { format });
            if (res && res.skipped) {
                if (confirm(`${res.reason}\n\n¿Deseas generar el ticket en PDF en su lugar? (Cancelar para omitir)`)) {
                    await window.api.sales.generateTicket(this.currentSale, { format });
                }
            }
        } catch (e) {
            alert('No se pudo imprimir el ticket térmico: ' + e.message);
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
        const restockCb = document.getElementById('sale-cancel-restock');
        if (!panel || !input) return;

        if (restockCb) restockCb.checked = true;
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
        const restock = document.getElementById('sale-cancel-restock')?.checked !== false;
        const reason = input?.value?.trim();
        if (!reason) {
            alert('La cancelación requiere motivo.');
            return;
        }

        try {
            this.currentSale = await window.api.sales.cancel(this.currentSale.id, reason, { restock });
            this.renderSaleDetail();
            this.hideSaleCancelPanel();
            this.loadPosInventoryCache?.().catch(() => {});
            this.loadCustomersCache?.().catch(() => {});
            this.refreshShiftBadge?.().catch(() => {});
        } catch (e) {
            alert('No se pudo cancelar la venta: ' + e.message);
        }
    },

    scheduleSalesSearch(delay = 250) {
        this.currentSalesPage = 1;
        clearTimeout(this.salesSearchTimer);
        this.salesSearchTimer = setTimeout(() => {
            this.loadSales().catch(() => {});
        }, delay);
    },

    showSaleNoteEditBox() {
        const box = document.getElementById('sale-detail-note-edit-box');
        const input = document.getElementById('sale-detail-note-input');
        if (!box || !input || !this.currentSale) return;

        input.value = this.currentSale.note || '';
        box.hidden = false;
        input.focus();
    },

    hideSaleNoteEditBox() {
        const box = document.getElementById('sale-detail-note-edit-box');
        const input = document.getElementById('sale-detail-note-input');
        if (box) box.hidden = true;
        if (input) input.value = '';
    },

    async saveSaleNoteUpdate() {
        if (!this.currentSale) return;

        const input = document.getElementById('sale-detail-note-input');
        const noteValue = input ? input.value.trim() : '';

        try {
            const updatedSale = await window.api.sales.updateNote(this.currentSale.id, noteValue);
            this.currentSale = updatedSale;
            this.renderSaleDetail();
            this.hideSaleNoteEditBox();
        } catch (e) {
            alert('No se pudo guardar la nota de la venta: ' + e.message);
        }
    }
};
