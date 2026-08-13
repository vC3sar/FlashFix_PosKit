export const saleMethods = {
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
        document.getElementById('sale-item-price').value = '';
        document.getElementById('sale-customer-name').value = '';
        document.getElementById('sale-customer-phone').value = '';
        document.getElementById('sale-note').value = '';
        document.getElementById('sale-payment-method').value = 'Efectivo';
        document.getElementById('sale-cash-received').value = '';
        document.getElementById('sale-discount').value = '';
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
        const price = parseFloat(priceInput.value);
        const productId = descriptionInput.getAttribute('data-product-id') ? parseInt(descriptionInput.getAttribute('data-product-id')) : null;

        if (!description || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price < 0) {
            alert('Ingresa descripción, cantidad y precio válidos.');
            return;
        }

        const lineTotal = quantity * price;
        this.saleCart.push({
            product_id: productId,
            description,
            quantity,
            unit_price: price,
            line_total: lineTotal
        });

        descriptionInput.value = '';
        descriptionInput.removeAttribute('data-product-id');
        quantityInput.value = '1';
        priceInput.value = '';
        descriptionInput.focus();

        this.renderSaleCart();
    },

    removeSaleCartItem(index) {
        this.saleCart.splice(index, 1);
        this.renderSaleCart();
    },

    renderSaleCart() {
        const tbody = document.getElementById('sale-cart-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        const subtotal = this.getSaleSubtotal();
        const discount = this.getSaleDiscount();
        const total = this.getSaleTotal();

        const cashInput = document.getElementById('sale-cash-received');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const change = Math.max(cashReceived - total, 0);

        document.getElementById('sale-subtotal').textContent = this.formatMoney(subtotal);
        document.getElementById('sale-discount-display').textContent = this.formatMoney(discount);
        document.getElementById('sale-total').textContent = this.formatMoney(total);
        document.getElementById('sale-change').textContent = this.formatMoney(change);

        this.saleCart.forEach((item, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <strong>${item.description}</strong><br>
                    <span>${item.quantity} x $${this.formatMoney(item.unit_price)}</span>
                </td>
                <td class="text-right">
                    <strong>$${this.formatMoney(item.line_total)}</strong>
                </td>
                <td style="width: 40px; text-align: center;">
                    <button type="button" class="btn btn-sm btn-link text-danger" style="padding: 0;"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            row.querySelector('button').addEventListener('click', () => this.removeSaleCartItem(index));
            tbody.appendChild(row);
        });
    },

    async loadSales() {
        const searchInput = document.getElementById('sales-search-input');
        const statusFilter = document.getElementById('sales-status-filter');
        const search = searchInput?.value || '';
        const status = statusFilter?.value || '';

        const sales = await window.api.sales.list({ search, status });
        console.log("List of sales loaded:", sales);
        const tbody = document.getElementById('sales-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        sales.forEach(sale => {
            const tr = document.createElement('tr');
            const statusClass = sale.status === 'Cancelada' ? 'badge-danger' : 'badge-success';
            tr.innerHTML = `
                <td><strong>${sale.folio}</strong></td>
                <td>${this.formatDateTimeShort(sale.created_at)}</td>
                <td>${sale.customer_name || 'Público general'}</td>
                <td>$${this.formatMoney(sale.total)}</td>
                <td><span class="badge badge-secondary">${sale.payment_method}</span></td>
                <td><span class="badge ${statusClass}">${sale.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" title="Ver detalle"><i class="fa-solid fa-eye"></i></button>
                </td>
            `;
            tr.querySelector('button').addEventListener('click', () => this.loadSaleDetail(sale.id));
            tbody.appendChild(tr);
        });
    },

    async completeSale() {
        if (!this.saleCart.length) {
            alert('El carrito está vacío.');
            return;
        }

        const total = this.getSaleTotal();
        const cashInput = document.getElementById('sale-cash-received');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const method = document.getElementById('sale-payment-method').value;

        if (method === 'Efectivo' && cashReceived < total) {
            alert('El efectivo recibido es menor que el total de la venta.');
            return;
        }

        const data = {
            customer_name: document.getElementById('sale-customer-name').value.trim() || null,
            customer_phone: document.getElementById('sale-customer-phone').value.trim() || null,
            note: document.getElementById('sale-note').value.trim() || null,
            payment_method: method,
            discount: this.getSaleDiscount(),
            cash_received: method === 'Efectivo' ? cashReceived : null,
            items: this.saleCart
        };

        try {
            const sale = await window.api.sales.create(data);
            this.resetSaleForm();
            await this.loadSaleDetail(sale.id);
            await this.loadSales().catch(() => {});
            
            if (this.playNotificationSound) this.playNotificationSound();
        } catch (e) {
            alert('No se pudo registrar la venta: ' + e.message);
        }
    },

    async loadSaleDetail(id) {
        try {
            console.log("Loading sale detail for ID:", id);
            this.currentSale = await window.api.sales.get(id);
            console.log("Retrieved sale:", this.currentSale);
            this.renderSaleDetail();
            this.showView('sale-detail');
        } catch (e) {
            console.error("Error loading sale detail:", e);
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
                document.getElementById('sale-detail-cancel-reason').textContent = sale.cancel_reason || 'Sin motivo especificado';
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

    scheduleSalesSearch(delay = 250) {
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
            
            if (this.playNotificationSound) this.playNotificationSound();
        } catch (e) {
            alert('No se pudo guardar la nota de la venta: ' + e.message);
        }
    }
};
