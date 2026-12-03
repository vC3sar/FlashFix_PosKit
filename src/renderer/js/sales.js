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
        const nameEl = document.getElementById('sale-customer-name');
        const phoneEl = document.getElementById('sale-customer-phone');
        const noteEl = document.getElementById('sale-note');

        if (discountEl) ticket.discount = Math.max(parseFloat(discountEl.value) || 0, 0);
        if (methodEl) ticket.paymentMethod = methodEl.value || 'Efectivo';
        if (cashEl) ticket.cashReceived = cashEl.value;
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
        const nameEl = document.getElementById('sale-customer-name');
        const phoneEl = document.getElementById('sale-customer-phone');
        const noteEl = document.getElementById('sale-note');

        if (discountEl) discountEl.value = ticket.discount ? String(ticket.discount) : '';
        if (methodEl) methodEl.value = ticket.paymentMethod || 'Efectivo';
        if (cashEl) cashEl.value = ticket.cashReceived || '';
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

        // Method pills inside Checkout Modal
        document.querySelectorAll('#pos-method-pills .pos-method-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectPaymentMethod(btn.dataset.method || 'Efectivo', true);
            });
        });

        // Quick cash bills
        document.querySelectorAll('#pos-checkout-modal .pos-bill-btn').forEach(btn => {
            btn.addEventListener('click', () => this.applyCashBill(btn.dataset.bill));
        });

        // Checkout modal inputs
        ['sale-discount', 'sale-cash-received', 'sale-customer-name', 'sale-customer-phone', 'sale-note'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                this.syncActiveTicketFromForm();
                this.renderSaleCart();
                this.updateCheckoutModalDisplay();
            });
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.completeSale({ printTicket: false });
                }
            });
        });

        document.getElementById('btn-complete-sale-print')?.addEventListener('click', () => {
            this.completeSale({ printTicket: true });
        });

        // Close modal backdrops & buttons
        document.querySelectorAll('[data-close-pos-modal]').forEach(el => {
            el.addEventListener('click', () => {
                const target = el.getAttribute('data-close-pos-modal');
                if (target === 'checkout') this.closeCheckoutModal();
                else if (target === 'search') this.closePosSearchModal();
                else if (target === 'common') this.closePosCommonModal();
            });
        });

        // F10 Search Modal input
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

        // F11 Common Modal Enter support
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

        // Post-sale banner actions
        document.getElementById('btn-pos-last-ticket')?.addEventListener('click', async () => {
            if (!this.lastCompletedSale) return;
            try {
                await window.api.sales.generateTicket(this.lastCompletedSale);
            } catch (e) {
                alert('No se pudo generar el ticket: ' + e.message);
            }
        });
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

    async onEnterPosView() {
        this.initPos();
        if (!this.posInventoryCache.length) {
            await this.loadPosInventoryCache();
        } else {
            this.loadPosInventoryCache().catch(() => {});
        }
        this.renderPosTickets();
        this.renderSaleCart();
        this.focusPosEntry();
    },

    focusPosEntry() {
        requestAnimationFrame(() => {
            const input = document.getElementById('sale-item-description');
            if (input && !this.isAnyPosModalOpen()) {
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
                <span class="pos-ticket-count">${itemCount}</span>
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

        const { qty, term } = this.parsePosEntryQuery(raw);
        if (!term) return;

        if (!this.posInventoryCache.length) {
            await this.loadPosInventoryCache();
        }

        const lowerTerm = term.toLowerCase();

        // 1. Coincidencia exacta por código (prioridad para escáner de códigos de barras)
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

        // 2. Si hay sugerencia activa en el autocompletado
        if (list && !list.hidden && this.posAutocompleteIndex >= 0 && this.posAutocompleteMatches[this.posAutocompleteIndex]) {
            this.addProductDirectlyToCart(this.posAutocompleteMatches[this.posAutocompleteIndex], qty);
            input.value = '';
            this.posAutocompleteMatches = [];
            list.hidden = true;
            input.focus();
            return;
        }

        // 3. Búsqueda parcial en caché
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

        // 4. Si no existe en inventario, abrir Producto Común pre-llenado
        if (list) list.hidden = true;
        this.openPosCommonModal(false, term, qty);
        input.value = '';
    },

    addProductDirectlyToCart(product, qty = 1) {
        if (!product) return;
        const quantity = Math.max(parseFloat(qty) || 1, 0.001);
        const unitPrice = Math.max(Number(product.sale_price) || 0, 0);
        const ticket = this.getActiveTicket();

        const existingIndex = ticket.items.findIndex(item => item.product_id && item.product_id === product.id);
        if (existingIndex >= 0) {
            const existing = ticket.items[existingIndex];
            existing.quantity = Math.round((existing.quantity + quantity) * 1000) / 1000;
            existing.line_total = Math.round(existing.quantity * existing.unit_price * 100) / 100;
            existing.max_stock = product.stock;
            this.posSelectedRowIndex = existingIndex;
        } else {
            ticket.items.push({
                product_id: product.id,
                code: product.code || '',
                description: product.name,
                quantity,
                unit_price: unitPrice,
                line_total: Math.round(quantity * unitPrice * 100) / 100,
                max_stock: product.stock
            });
            this.posSelectedRowIndex = ticket.items.length - 1;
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
            item => !item.product_id && item.description.toLowerCase() === desc.toLowerCase() && Number(item.unit_price) === price
        );

        if (existingIndex >= 0) {
            const existing = ticket.items[existingIndex];
            existing.quantity = Math.round((existing.quantity + qty) * 1000) / 1000;
            existing.line_total = Math.round(existing.quantity * existing.unit_price * 100) / 100;
            this.posSelectedRowIndex = existingIndex;
        } else {
            ticket.items.push({
                product_id: null,
                code: 'COMÚN',
                description: desc,
                quantity: qty,
                unit_price: price,
                line_total: Math.round(qty * price * 100) / 100,
                max_stock: null
            });
            this.posSelectedRowIndex = ticket.items.length - 1;
        }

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
        const isCash = method === 'Efectivo';

        if (cashGroup) cashGroup.hidden = !isCash;
        if (changeRow) changeRow.hidden = !isCash;
        this.renderSaleCart();
        this.updateCheckoutModalDisplay();
    },

    selectPaymentMethod(method, focusCash = false) {
        const valid = ['Efectivo', 'Tarjeta', 'Transferencia', 'Mixto'].includes(method) ? method : 'Efectivo';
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
        item.line_total = Math.round(item.quantity * item.unit_price * 100) / 100;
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
                item.line_total = Math.round(item.quantity * item.unit_price * 100) / 100;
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
            if (item.product_id) {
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

            row.innerHTML = `
                <td class="pos-cart-code">${this.escapeHtml(item.code || (item.product_id ? `#${item.product_id}` : 'COMÚN'))}</td>
                <td class="pos-cart-desc">${this.escapeHtml(item.description)}</td>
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
            row.querySelector('.pos-cart-price-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.startInlinePriceEdit(index, priceCell);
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

        // Inventory tab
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
        const ids = ['pos-checkout-modal', 'pos-search-modal', 'pos-common-modal'];
        return ids.some(id => {
            const el = document.getElementById(id);
            return Boolean(el && !el.hidden);
        });
    },

    closeActivePosModal() {
        if (!document.getElementById('pos-checkout-modal')?.hidden) {
            this.closeCheckoutModal();
            return true;
        }
        if (!document.getElementById('pos-search-modal')?.hidden) {
            this.closePosSearchModal();
            return true;
        }
        if (!document.getElementById('pos-common-modal')?.hidden) {
            this.closePosCommonModal();
            return true;
        }
        return false;
    },

    openCheckoutModal() {
        const ticket = this.getActiveTicket();
        if (!ticket.items.length) {
            alert('Agrega al menos un artículo al ticket antes de cobrar.');
            this.focusPosEntry();
            return;
        }

        const modal = document.getElementById('pos-checkout-modal');
        if (!modal) return;

        this.syncFormFromActiveTicket();
        const total = this.getSaleTotal();
        const method = document.getElementById('sale-payment-method')?.value || 'Efectivo';
        const cashInput = document.getElementById('sale-cash-received');
        if (method === 'Efectivo' && cashInput && !cashInput.value) {
            cashInput.value = total.toFixed(2);
        }

        this.updateCheckoutModalDisplay();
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

    showLastSaleBanner(sale) {
        const bar = document.getElementById('pos-last-sale-bar');
        const summary = document.getElementById('pos-last-sale-summary');
        if (!bar || !summary || !sale) return;

        let text = `Venta ${sale.folio} cobrada por $${this.formatMoney(sale.total)}`;
        if (sale.payment_method === 'Efectivo' && sale.change_amount != null) {
            text += ` · Cambio: $${this.formatMoney(sale.change_amount)}`;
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

    async completeSale({ printTicket = false } = {}) {
        const ticket = this.getActiveTicket();
        if (!ticket.items.length) {
            alert('El carrito está vacío.');
            return;
        }

        const total = this.getSaleTotal();
        const cashInput = document.getElementById('sale-cash-received');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const method = document.getElementById('sale-payment-method')?.value || 'Efectivo';

        if (method === 'Efectivo' && cashReceived < total) {
            alert('El efectivo recibido es menor que el total de la venta.');
            cashInput?.focus();
            cashInput?.select();
            return;
        }

        const data = {
            customer_name: document.getElementById('sale-customer-name')?.value.trim() || null,
            customer_phone: document.getElementById('sale-customer-phone')?.value.trim() || null,
            note: document.getElementById('sale-note')?.value.trim() || null,
            payment_method: method,
            discount: this.getSaleDiscount(),
            cash_received: method === 'Efectivo' ? cashReceived : null,
            items: ticket.items.map(({ product_id, description, quantity, unit_price, line_total }) => ({
                product_id,
                description,
                quantity,
                unit_price,
                line_total
            }))
        };

        try {
            const sale = await window.api.sales.create(data);
            this.lastCompletedSale = sale;

            if (this.playNotificationSound) this.playNotificationSound();
            if (printTicket) {
                window.api.sales.generateTicket(sale).catch((err) => {
                    alert('Venta cobrada, pero no se pudo generar el ticket: ' + err.message);
                });
            }

            // Cerrar modal y limpiar/cerrar el ticket cobrado quedándose en Caja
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
            this.loadSales().catch(() => {});
            this.focusPosEntry();
        } catch (e) {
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

        const cancelSection = document.getElementById('sale-cancel-reason-line');
        if (cancelSection) {
            cancelSection.hidden = !isCanceled;
            if (isCanceled) {
                document.getElementById('sale-detail-cancel-reason').textContent = sale.cancellation_reason || sale.cancel_reason || 'Sin motivo especificado';
            }
        }

        const btnCancel = document.getElementById('btn-cancel-sale');
        if (btnCancel) {
            btnCancel.hidden = isCanceled;
        }

        this.hideSaleNoteEditBox();

        const tbody = document.getElementById('sale-detail-items');
        if (!tbody) return;

        tbody.innerHTML = '';
        sale.items.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${this.escapeHtml(item.description)}</td>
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
