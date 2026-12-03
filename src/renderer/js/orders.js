export const orderMethods = {
    currentOrdersPage: 1,
    ordersPerPage: 50,
    pendingQuotationSource: null,

    createOrderFromQuotation(quotation) {
        if (!quotation) return;
        this.pendingQuotationSource = quotation;
        this.showView('order-form');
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

    scheduleOrderSearch(delay = 250) {
        this.currentOrdersPage = 1;
        clearTimeout(this.orderSearchTimer);
        this.orderSearchTimer = setTimeout(() => {
            this.loadOrders().catch(() => {});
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
        filters.limit = this.ordersPerPage || 50;
        filters.offset = ((this.currentOrdersPage || 1) - 1) * filters.limit;

        const result = await window.api.orders.list(filters);
        const tbody = document.getElementById('orders-tbody');
        tbody.innerHTML = '';

        (result.data || []).forEach(order => {
            const tr = document.createElement('tr');
            const dashboardDate = this.getDashboardDate(order);
            tr.innerHTML = `
                <td><strong>${order.folio}</strong></td>
                <td>${order.customer_name}</td>
                <td>${order.device_brand} ${order.device_model}</td>
                <td><span class="badge ${this.getBadgeClass(order.status)}">${order.status}</span></td>
                <td><span class="badge ${this.getWarrantyBadgeClass(order.warranty_status)}">${order.warranty_status}</span></td>
                <td>${this.formatDateShort(dashboardDate)}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="app.loadOrderDetail(${order.id})"><i class="fa-solid fa-eye"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        this.renderOrderPagination(result.total || 0);
    },

    renderOrderPagination(total) {
        const container = document.getElementById('orders-pagination');
        if (!container) return;
        container.innerHTML = '';

        const limit = this.ordersPerPage || 50;
        const totalPages = Math.ceil(total / limit) || 1;
        const currentPage = this.currentOrdersPage || 1;

        if (total === 0) {
            container.innerHTML = '<span class="text-muted" style="margin: 0 10px;">No hay registros</span>';
            return;
        }

        const btnPrev = document.createElement('button');
        btnPrev.className = 'btn btn-sm btn-secondary';
        btnPrev.innerHTML = '<i class="fa-solid fa-chevron-left"></i> Anterior';
        btnPrev.disabled = currentPage <= 1;
        btnPrev.onclick = () => {
            this.currentOrdersPage--;
            this.loadOrders();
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
            this.currentOrdersPage++;
            this.loadOrders();
        };

        container.appendChild(btnPrev);
        container.appendChild(spanInfo);
        container.appendChild(btnNext);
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
            device_password: document.getElementById('f-device_password').value,
            unlock_pattern: document.getElementById('f-unlock_pattern').value,
            total_cost: parseFloat(document.getElementById('f-total_cost').value) || 0,
            advance_payment: parseFloat(document.getElementById('f-advance_payment').value) || 0,
            warranty_days: parseInt(document.getElementById('f-warranty_days').value) || 30
        };

        const id = document.getElementById('form-order-id').value;
        try {
            let savedOrder;
            if (id) {
                savedOrder = await window.api.orders.update(parseInt(id), data);
            } else {
                savedOrder = await window.api.orders.create(data);
            }
            
            // Navegar a los detalles de la orden
            if (this.pendingQuotationSource && savedOrder?.id) {
                try {
                    await window.api.quotations.convert(this.pendingQuotationSource.id, savedOrder.id);
                } catch (qErr) {
                    console.error('Error asociando cotización convertida:', qErr);
                }
                this.pendingQuotationSource = null;
            }

            await this.loadOrderDetail(savedOrder.id);

            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            const dashboardNav = document.querySelector('.nav-item[data-view="dashboard"]');
            if (dashboardNav) dashboardNav.classList.add('active');
            
            if (this.playNotificationSound) this.playNotificationSound();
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
            this.renderSecurityCard(order);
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

    renderSecurityCard(order) {
        const card = document.getElementById('d-security-card');
        const pwSection = document.getElementById('d-password-section');
        const patSection = document.getElementById('d-pattern-section');
        const pwEl = document.getElementById('d-device-password');
        const seqEl = document.getElementById('d-pattern-sequence');
        const toggleBtn = document.getElementById('btn-toggle-password');
        const canvas = document.getElementById('d-pattern-canvas');

        if (!card) return;

        const hasPassword = Boolean(order.device_password && String(order.device_password).trim());
        const hasPattern = Boolean(order.unlock_pattern && String(order.unlock_pattern).trim());

        card.style.display = (hasPassword || hasPattern) ? 'block' : 'none';

        if (pwSection) pwSection.style.display = hasPassword ? 'block' : 'none';
        if (pwEl) {
            pwEl.textContent = order.device_password || '';
            pwEl.style.filter = 'blur(4px)';
        }

        // Toggle de visibilidad de contraseña
        if (toggleBtn) {
            toggleBtn.onclick = null;
            toggleBtn.onclick = () => {
                const hidden = pwEl.style.filter !== 'none' && pwEl.style.filter !== '';
                pwEl.style.filter = hidden ? 'none' : 'blur(4px)';
                toggleBtn.querySelector('i').className = hidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
            };
        }

        if (patSection) patSection.style.display = hasPattern ? 'block' : 'none';
        if (seqEl) seqEl.textContent = order.unlock_pattern || '';

        if (canvas && hasPattern) {
            // Animar al cargar
            this.drawDetailPattern(canvas, order.unlock_pattern, true);

            // Re-animar al hacer clic
            canvas.onclick = null;
            canvas.onclick = () => this.drawDetailPattern(canvas, order.unlock_pattern, true);
        }
    },

    drawDetailPattern(canvas, pattern, animate = false) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const nodes = String(pattern).split('-').map(Number).filter(n => n >= 1 && n <= 9);
        if (nodes.length === 0) return;

        const padding = 18;
        const size = canvas.width - (padding * 2);
        const step = size / 2;

        const getCoords = (num) => {
            const row = Math.floor((num - 1) / 3);
            const col = (num - 1) % 3;
            return { x: padding + col * step, y: padding + row * step };
        };

        // Fondo ligeramente distinto por el tamaño mayor
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface-hover') || '#1e293b';
        ctx.roundRect(0, 0, canvas.width, canvas.height, 10);
        ctx.fill();

        // Puntos de fondo
        ctx.fillStyle = '#4b5563';
        for (let i = 1; i <= 9; i++) {
            const { x, y } = getCoords(i);
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        if (animate) {
            this._animateDetailPattern(ctx, canvas, nodes, getCoords);
        } else {
            this._drawDetailPatternStatic(ctx, nodes, getCoords);
        }
    },

    _drawDetailPatternStatic(ctx, nodes, getCoords) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        nodes.forEach((node, i) => {
            const { x, y } = getCoords(node);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.fillStyle = '#3b82f6';
        nodes.forEach(node => {
            const { x, y } = getCoords(node);
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
        });
    },

    _animateDetailPattern(ctx, canvas, nodes, getCoords) {
        // Cancelar animación previa (puede ser rAF o setTimeout)
        if (canvas._animFrameId) {
            cancelAnimationFrame(canvas._animFrameId);
            clearTimeout(canvas._animFrameId);
        }

        let currentNodeIndex = 0;
        let progress = 0;
        const speed = 0.03; // Más lento = cámara lenta

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Fondo
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface-hover') || '#1e293b';
            ctx.beginPath();
            ctx.roundRect(0, 0, canvas.width, canvas.height, 10);
            ctx.fill();

            // Puntos de fondo
            ctx.fillStyle = '#4b5563';
            for (let i = 1; i <= 9; i++) {
                const { x, y } = getCoords(i);
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();
            }

            // Líneas ya completadas
            if (nodes.length > 1) {
                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                for (let i = 0; i <= Math.min(currentNodeIndex, nodes.length - 1); i++) {
                    const { x, y } = getCoords(nodes[i]);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }

                // Línea en progreso
                if (currentNodeIndex < nodes.length - 1) {
                    const from = getCoords(nodes[currentNodeIndex]);
                    const to = getCoords(nodes[currentNodeIndex + 1]);
                    ctx.lineTo(
                        from.x + (to.x - from.x) * progress,
                        from.y + (to.y - from.y) * progress
                    );
                }
                ctx.stroke();
            }

            // Puntos activados con halo pulsante
            ctx.fillStyle = '#3b82f6';
            for (let i = 0; i <= currentNodeIndex; i++) {
                const { x, y } = getCoords(nodes[i]);
                // Halo
                ctx.beginPath();
                ctx.arc(x, y, 11, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(59,130,246,0.2)';
                ctx.fill();
                // Punto principal
                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fillStyle = '#3b82f6';
                ctx.fill();
            }

            if (currentNodeIndex < nodes.length - 1) {
                progress += speed;
                if (progress >= 1) {
                    progress = 0;
                    currentNodeIndex++;
                }
                canvas._animFrameId = requestAnimationFrame(draw);
            } else {
                // Pausa breve y reinicia el bucle
                canvas._animFrameId = setTimeout(() => {
                    currentNodeIndex = 0;
                    progress = 0;
                    canvas._animFrameId = requestAnimationFrame(draw);
                }, 900);
            }
        };

        canvas._animFrameId = requestAnimationFrame(draw);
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
        document.getElementById('f-device_password').value = order.device_password || '';
        document.getElementById('f-unlock_pattern').value = order.unlock_pattern || '';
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

    viewOrderDetailFromDashboard(orderId) {
        this.loadOrderDetail(orderId).catch(() => {
            alert('No se pudo abrir el detalle de la orden.');
        });
    }
};
