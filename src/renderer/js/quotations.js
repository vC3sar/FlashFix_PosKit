export const quotationMethods = {
    currentQuotationsPage: 1,
    quotationsPerPage: 50,
    quotationsSearchTimer: null,
    currentQuotation: null,

    initQuotations() {
        const partsInput = document.getElementById('q-parts-cost');
        const laborInput = document.getElementById('q-labor-cost');
        const totalInput = document.getElementById('q-total-cost');

        const calculateTotal = () => {
            const parts = parseFloat(partsInput?.value) || 0;
            const labor = parseFloat(laborInput?.value) || 0;
            if (totalInput) {
                totalInput.value = parts + labor;
            }
        };

        partsInput?.addEventListener('input', calculateTotal);
        laborInput?.addEventListener('input', calculateTotal);

        // Tab sub-level
        document.getElementById('tab-btn-quote-form')?.addEventListener('click', () => {
            this.switchQuotationTab('form');
        });

        document.getElementById('tab-btn-quote-history')?.addEventListener('click', () => {
            this.switchQuotationTab('history');
            this.loadQuotations();
        });

        document.getElementById('btn-quote-new-toolbar')?.addEventListener('click', () => {
            this.clearQuotationForm();
            this.switchQuotationTab('form');
        });

        // Botones de acción del formulario
        document.getElementById('btn-quote-clear')?.addEventListener('click', () => {
            this.clearQuotationForm();
        });

        document.getElementById('btn-quote-whatsapp')?.addEventListener('click', () => {
            this.sendCurrentQuotationWhatsApp();
        });

        document.getElementById('btn-quote-qr')?.addEventListener('click', () => {
            this.showCurrentQuotationQR();
        });

        document.getElementById('btn-quote-print')?.addEventListener('click', () => {
            this.printCurrentQuotation();
        });

        document.getElementById('btn-quote-convert-main')?.addEventListener('click', () => {
            this.convertCurrentQuotationToOrder();
        });

        document.getElementById('quotation-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveQuotation();
        });

        // Búsqueda en historial
        document.getElementById('btn-quote-search')?.addEventListener('click', () => {
            this.loadQuotations();
        });

        document.getElementById('quote-search-input')?.addEventListener('input', () => {
            this.scheduleQuotationSearch();
        });

        document.getElementById('quote-search-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadQuotations();
        });

        document.getElementById('quote-status-filter')?.addEventListener('change', () => {
            this.loadQuotations();
        });

        // Modales
        const closeQr = () => {
            const modal = document.getElementById('quotation-qr-modal');
            if (modal) modal.hidden = true;
        };
        document.getElementById('btn-close-quote-qr-x')?.addEventListener('click', closeQr);
        document.getElementById('btn-close-quote-qr-backdrop')?.addEventListener('click', closeQr);
        document.getElementById('btn-close-quote-qr-bottom')?.addEventListener('click', closeQr);
        document.getElementById('btn-quote-qr-convert')?.addEventListener('click', () => {
            closeQr();
            if (this.currentQuotation) {
                this.createOrderFromQuotation(this.currentQuotation);
            }
        });
    },

    switchQuotationTab(tabName) {
        const formBtn = document.getElementById('tab-btn-quote-form');
        const historyBtn = document.getElementById('tab-btn-quote-history');
        const formSec = document.getElementById('quote-form-section');
        const historySec = document.getElementById('quote-history-section');

        if (tabName === 'form') {
            formBtn?.classList.add('active');
            historyBtn?.classList.remove('active');
            if (formSec) formSec.style.display = 'block';
            if (historySec) historySec.style.display = 'none';
        } else {
            formBtn?.classList.remove('active');
            historyBtn?.classList.add('active');
            if (formSec) formSec.style.display = 'none';
            if (historySec) historySec.style.display = 'block';
        }
    },

    clearQuotationForm() {
        const form = document.getElementById('quotation-form');
        if (form) form.reset();
        document.getElementById('q-id').value = '';
        
        const folioBadge = document.getElementById('q-folio-badge');
        if (folioBadge) {
            folioBadge.textContent = 'Folio: Auto (COT-XXXX)';
            folioBadge.className = 'badge badge-info';
        }

        const statusBadge = document.getElementById('q-status-badge');
        if (statusBadge) {
            statusBadge.style.display = 'none';
        }

        this.currentQuotation = null;
    },

    getQuotationFormData() {
        return {
            id: document.getElementById('q-id')?.value || null,
            customer_name: document.getElementById('q-customer-name')?.value?.trim() || '',
            customer_phone: document.getElementById('q-customer-phone')?.value?.trim() || '',
            device_brand: document.getElementById('q-device-brand')?.value?.trim() || '',
            device_model: document.getElementById('q-device-model')?.value?.trim() || '',
            device_type: document.getElementById('q-device-type')?.value || 'Celular',
            estimated_time: document.getElementById('q-estimated-time')?.value?.trim() || '',
            reported_issue: document.getElementById('q-reported-issue')?.value?.trim() || '',
            diagnosis: document.getElementById('q-diagnosis')?.value?.trim() || '',
            internal_notes: document.getElementById('q-internal-notes')?.value?.trim() || '',
            parts_cost: parseFloat(document.getElementById('q-parts-cost')?.value) || 0,
            labor_cost: parseFloat(document.getElementById('q-labor-cost')?.value) || 0,
            total_cost: parseFloat(document.getElementById('q-total-cost')?.value) || 0,
            warranty_days: parseInt(document.getElementById('q-warranty-days')?.value, 10) || 30,
            validity_days: parseInt(document.getElementById('q-validity-days')?.value, 10) || 15
        };
    },

    async saveQuotation(silent = false) {
        const data = this.getQuotationFormData();

        if (!data.customer_name || !data.device_brand || !data.device_model || !data.reported_issue) {
            alert('Por favor completa los campos requeridos: Cliente, Marca, Modelo y Falla.');
            return null;
        }

        try {
            let saved;
            if (data.id) {
                saved = await window.api.quotations.update(parseInt(data.id, 10), data);
            } else {
                saved = await window.api.quotations.create(data);
            }

            this.currentQuotation = saved;
            document.getElementById('q-id').value = saved.id;
            
            const folioBadge = document.getElementById('q-folio-badge');
            if (folioBadge) {
                folioBadge.textContent = `Folio: ${saved.folio}`;
                folioBadge.className = 'badge badge-primary';
            }

            const statusBadge = document.getElementById('q-status-badge');
            if (statusBadge) {
                statusBadge.textContent = saved.status;
                statusBadge.style.display = 'inline-block';
                statusBadge.className = `badge ${saved.status === 'Convertida' ? 'badge-success' : 'badge-warning'}`;
            }

            if (!silent) {
                if (typeof this.showToast === 'function') {
                    this.showToast(`Cotización ${saved.folio} guardada exitosamente`, 'success');
                } else {
                    alert(`Cotización ${saved.folio} guardada exitosamente.`);
                }
            }

            return saved;
        } catch (err) {
            console.error('Error guardando cotización:', err);
            alert('Error al guardar la cotización: ' + err.message);
            return null;
        }
    },

    scheduleQuotationSearch(delay = 250) {
        this.currentQuotationsPage = 1;
        clearTimeout(this.quotationsSearchTimer);
        this.quotationsSearchTimer = setTimeout(() => {
            this.loadQuotations().catch(() => {});
        }, delay);
    },

    async loadQuotations() {
        const searchInput = document.getElementById('quote-search-input');
        const statusFilter = document.getElementById('quote-status-filter');
        const tbody = document.getElementById('quotations-tbody');
        if (!tbody) return;

        const filters = {
            search: searchInput?.value || '',
            status: statusFilter?.value || 'all',
            limit: this.quotationsPerPage || 50,
            offset: ((this.currentQuotationsPage || 1) - 1) * (this.quotationsPerPage || 50)
        };

        try {
            const result = await window.api.quotations.list(filters);
            tbody.innerHTML = '';

            const list = result?.data || [];
            if (list.length === 0) {
                tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 24px;">No hay cotizaciones registradas.</td></tr>`;
                this.renderQuotationPagination(0);
                return;
            }

            list.forEach(q => {
                const tr = document.createElement('tr');
                const isConverted = q.status === 'Convertida';
                const statusBadgeClass = isConverted ? 'badge-success' : (q.status === 'Rechazada' ? 'badge-danger' : 'badge-warning');
                const dateFormatted = this.formatDateShort ? this.formatDateShort(q.created_at) : (q.created_at ? q.created_at.slice(0, 10) : '');

                tr.innerHTML = `
                    <td><strong>${q.folio}</strong></td>
                    <td>${dateFormatted}</td>
                    <td>
                        <div><strong>${q.customer_name || 'Sin nombre'}</strong></div>
                        <small style="color: var(--text-muted);">${q.customer_phone || ''}</small>
                    </td>
                    <td>${q.device_brand || ''} ${q.device_model || ''}</td>
                    <td style="max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${q.reported_issue || ''}">
                        ${q.reported_issue || '-'}
                    </td>
                    <td><strong>$${(q.total_cost || 0).toFixed(2)}</strong></td>
                    <td>${q.validity_days || 15} días</td>
                    <td><span class="badge ${statusBadgeClass}">${q.status}</span></td>
                    <td>
                        <div class="quotation-action-btn-group">
                            <button type="button" class="btn btn-sm btn-primary" onclick="app.convertQuotationById(${q.id})" title="Llevar a Crear Orden">
                                <i class="fa-solid fa-arrow-right-to-bracket"></i> Orden
                            </button>
                            <button type="button" class="btn btn-sm btn-wa" onclick="app.sendQuotationWhatsApp(${q.id})" title="Enviar por WhatsApp">
                                <i class="fa-brands fa-whatsapp"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-secondary" onclick="app.printQuotation(${q.id})" title="Imprimir Ticket">
                                <i class="fa-solid fa-print"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-secondary" onclick="app.loadQuotationIntoForm(${q.id})" title="Editar en Panel">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-danger" onclick="app.deleteQuotationPrompt(${q.id})" title="Eliminar">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            this.renderQuotationPagination(result.total || 0);
        } catch (err) {
            console.error('Error cargando cotizaciones:', err);
        }
    },

    renderQuotationPagination(total) {
        const container = document.getElementById('quotations-pagination');
        if (!container) return;
        container.innerHTML = '';

        const limit = this.quotationsPerPage || 50;
        const totalPages = Math.ceil(total / limit) || 1;
        const currentPage = this.currentQuotationsPage || 1;

        if (total === 0) return;

        const btnPrev = document.createElement('button');
        btnPrev.className = 'btn btn-sm btn-secondary';
        btnPrev.innerHTML = '<i class="fa-solid fa-chevron-left"></i> Anterior';
        btnPrev.disabled = currentPage <= 1;
        btnPrev.onclick = () => {
            this.currentQuotationsPage--;
            this.loadQuotations();
        };

        const spanInfo = document.createElement('span');
        spanInfo.className = 'pagination-info';
        spanInfo.style.margin = '0 15px';
        spanInfo.style.fontWeight = '500';
        spanInfo.textContent = `Página ${currentPage} de ${totalPages} (${total} cotizaciones)`;

        const btnNext = document.createElement('button');
        btnNext.className = 'btn btn-sm btn-secondary';
        btnNext.innerHTML = 'Siguiente <i class="fa-solid fa-chevron-right"></i>';
        btnNext.disabled = currentPage >= totalPages;
        btnNext.onclick = () => {
            this.currentQuotationsPage++;
            this.loadQuotations();
        };

        container.appendChild(btnPrev);
        container.appendChild(spanInfo);
        container.appendChild(btnNext);
    },

    async loadQuotationIntoForm(id) {
        try {
            const quotation = await window.api.quotations.get(id);
            if (!quotation) {
                alert('No se encontró la cotización solicitada.');
                return;
            }

            this.currentQuotation = quotation;
            document.getElementById('q-id').value = quotation.id;
            document.getElementById('q-customer-name').value = quotation.customer_name || '';
            document.getElementById('q-customer-phone').value = quotation.customer_phone || '';
            document.getElementById('q-device-brand').value = quotation.device_brand || '';
            document.getElementById('q-device-model').value = quotation.device_model || '';
            if (quotation.device_type) document.getElementById('q-device-type').value = quotation.device_type;
            document.getElementById('q-estimated-time').value = quotation.estimated_time || '';
            document.getElementById('q-reported-issue').value = quotation.reported_issue || '';
            document.getElementById('q-diagnosis').value = quotation.diagnosis || '';
            document.getElementById('q-internal-notes').value = quotation.internal_notes || '';
            document.getElementById('q-parts-cost').value = quotation.parts_cost || 0;
            document.getElementById('q-labor-cost').value = quotation.labor_cost || 0;
            document.getElementById('q-total-cost').value = quotation.total_cost || 0;
            document.getElementById('q-warranty-days').value = quotation.warranty_days || 30;
            document.getElementById('q-validity-days').value = quotation.validity_days || 15;

            const folioBadge = document.getElementById('q-folio-badge');
            if (folioBadge) {
                folioBadge.textContent = `Folio: ${quotation.folio}`;
                folioBadge.className = 'badge badge-primary';
            }

            const statusBadge = document.getElementById('q-status-badge');
            if (statusBadge) {
                statusBadge.textContent = quotation.status;
                statusBadge.style.display = 'inline-block';
                statusBadge.className = `badge ${quotation.status === 'Convertida' ? 'badge-success' : 'badge-warning'}`;
            }

            this.switchQuotationTab('form');
        } catch (err) {
            console.error('Error cargando cotización en formulario:', err);
            alert('Error al cargar la cotización: ' + err.message);
        }
    },

    async sendCurrentQuotationWhatsApp() {
        let quotation = this.currentQuotation;
        if (!quotation || !quotation.id) {
            // Guardar primero si no está guardada
            quotation = await this.saveQuotation(true);
            if (!quotation) return;
        }

        try {
            await window.api.quotations.openWhatsApp(quotation);
        } catch (err) {
            alert(err.message);
        }
    },

    async sendQuotationWhatsApp(id) {
        try {
            const quotation = await window.api.quotations.get(id);
            if (!quotation) return;
            await window.api.quotations.openWhatsApp(quotation);
        } catch (err) {
            alert(err.message);
        }
    },

    async printCurrentQuotation() {
        let quotation = this.currentQuotation;
        if (!quotation || !quotation.id) {
            quotation = await this.saveQuotation(true);
            if (!quotation) return;
        }

        try {
            await window.api.quotations.generateTicket(quotation);
        } catch (err) {
            alert('Error al generar ticket de cotización: ' + err.message);
        }
    },

    async printQuotation(id) {
        try {
            const quotation = await window.api.quotations.get(id);
            if (!quotation) return;
            await window.api.quotations.generateTicket(quotation);
        } catch (err) {
            alert('Error al generar ticket de cotización: ' + err.message);
        }
    },

    async showCurrentQuotationQR() {
        let quotation = this.currentQuotation;
        if (!quotation || !quotation.id) {
            quotation = await this.saveQuotation(true);
            if (!quotation) return;
        }
        await this.showQuotationQRModal(quotation);
    },

    async showQuotationQRModal(quotation) {
        this.currentQuotation = quotation;
        const modal = document.getElementById('quotation-qr-modal');
        const folioEl = document.getElementById('quote-qr-modal-folio');
        const imgEl = document.getElementById('quote-qr-image');
        const detailsEl = document.getElementById('quote-qr-details');

        if (!modal || !folioEl || !imgEl) return;

        folioEl.textContent = quotation.folio;
        detailsEl.innerHTML = `
            <strong>${quotation.customer_name || 'Cliente'}</strong><br>
            ${quotation.device_brand || ''} ${quotation.device_model || ''} - Total: $${(quotation.total_cost || 0).toFixed(2)}
        `;

        // Generar QR para mostrar en pantalla
        try {
            const qrText = `Cotización: ${quotation.folio}\nCliente: ${quotation.customer_name}\nEquipo: ${quotation.device_brand} ${quotation.device_model}\nTotal: $${quotation.total_cost}`;
            const qrDataUrl = await window.api.qr.generateGeneric(qrText);
            if (qrDataUrl) {
                imgEl.src = qrDataUrl;
            }
        } catch (e) {
            console.error('Error mostrando QR:', e);
        }

        modal.hidden = false;
    },

    async convertCurrentQuotationToOrder() {
        let quotation = this.currentQuotation;
        if (!quotation || !quotation.id) {
            // Guardar primero para que tenga ID y Folio
            quotation = await this.saveQuotation(true);
            if (!quotation) return;
        }

        this.createOrderFromQuotation(quotation);
    },

    async convertQuotationById(id) {
        try {
            const quotation = await window.api.quotations.get(id);
            if (!quotation) {
                alert('No se encontró la cotización.');
                return;
            }

            this.createOrderFromQuotation(quotation);
        } catch (err) {
            alert('Error al convertir cotización: ' + err.message);
        }
    },

    async deleteQuotationPrompt(id) {
        if (!confirm('¿Estás seguro de que deseas eliminar esta cotización?')) {
            return;
        }

        try {
            await window.api.quotations.delete(id);
            if (this.currentQuotation?.id === id) {
                this.clearQuotationForm();
            }
            this.loadQuotations();
        } catch (err) {
            alert('Error al eliminar cotización: ' + err.message);
        }
    }
};
