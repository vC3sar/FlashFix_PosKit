export const reportsMethods = {
    currentReportData: null,

    initReports() {
        const startInput = document.getElementById('report-start-date');
        const endInput = document.getElementById('report-end-date');
        
        if (startInput && endInput) {
            // Valor por defecto: últimos 30 días
            const today = new Date();
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(today.getDate() - 30);

            startInput.value = thirtyDaysAgo.toISOString().substring(0, 10);
            endInput.value = today.toISOString().substring(0, 10);
        }
    },

    setQuickDateRange(rangeType) {
        const startInput = document.getElementById('report-start-date');
        const endInput = document.getElementById('report-end-date');
        if (!startInput || !endInput) return;

        const today = new Date();
        let startDate = new Date();

        switch (rangeType) {
            case 'today':
                startDate = today;
                break;
            case 'week':
                // Inicio de la semana (Lunes)
                const day = today.getDay();
                const diff = today.getDate() - day + (day === 0 ? -6 : 1);
                startDate = new Date(today.setDate(diff));
                break;
            case 'month':
                // Primer día del mes
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                break;
            case 'last30':
            default:
                startDate.setDate(today.getDate() - 30);
                break;
        }

        // Restablecer today porque setDate puede mutarlo
        const todayStr = new Date().toISOString().substring(0, 10);

        startInput.value = startDate.toISOString().substring(0, 10);
        endInput.value = todayStr;

        this.loadReport();
    },

    async loadReport() {
        const typeSelect = document.getElementById('report-type');
        const startInput = document.getElementById('report-start-date');
        const endInput = document.getElementById('report-end-date');

        if (!typeSelect || !startInput || !endInput) return;

        const type = typeSelect.value;
        const startDate = startInput.value;
        const endDate = endInput.value;

        // Mostrar loading en el botón
        const btn = document.getElementById('btn-generate-report');
        const originalHtml = btn ? btn.innerHTML : '';
        if (btn) btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generando...';

        try {
            const data = await window.api.reports.generate({ type, startDate, endDate });
            this.currentReportData = data;
            this.renderReport(data);
        } catch (error) {
            console.error('Error al generar el reporte:', error);
            alert('No se pudo generar el reporte: ' + error.message);
        } finally {
            if (btn) btn.innerHTML = originalHtml;
        }
    },

    renderReport(data) {
        if (!data) return;

        // 1. KPI Caja
        document.getElementById('val-report-caja').textContent = `$${this.formatMoney(data.cashTotal)}`;

        // 2. KPI Ventas
        document.getElementById('val-report-sales').textContent = `$${this.formatMoney(data.salesKpis.total_revenue)}`;
        document.getElementById('sub-report-sales').textContent = `${data.salesKpis.count} ventas completadas | Ticket Prom: $${this.formatMoney(data.salesKpis.average_ticket)}`;

        // 3. KPI Abonos
        document.getElementById('val-report-orders-pay').textContent = `$${this.formatMoney(data.ordersKpis.payments_received)}`;
        document.getElementById('sub-report-orders-pay').textContent = `${data.ordersKpis.payments_count} abonos / anticipos cobrados`;

        // 4. KPI Órdenes Cantidad
        document.getElementById('val-report-orders-qty').textContent = data.ordersKpis.count;
        document.getElementById('sub-report-orders-qty').textContent = `Saldo por cobrar: $${this.formatMoney(data.ordersKpis.remaining_balance)}`;

        // Secciones detalladas
        const salesSection = document.getElementById('report-sales-section');
        const ordersSection = document.getElementById('report-orders-section');
        const paymentsSection = document.getElementById('report-payments-section');

        // Mostrar u ocultar secciones según tipo
        if (salesSection) salesSection.hidden = (data.type === 'orders');
        if (ordersSection) ordersSection.hidden = (data.type === 'sales');
        if (paymentsSection) paymentsSection.hidden = (data.type === 'sales');

        // Renderizar tabla ventas
        if (salesSection && !salesSection.hidden) {
            const tbody = document.getElementById('reports-sales-tbody');
            if (tbody) {
                tbody.innerHTML = '';
                if (!data.sales || data.sales.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay ventas registradas en este período</td></tr>';
                } else {
                    data.sales.forEach(sale => {
                        const tr = document.createElement('tr');
                        const statusClass = sale.status === 'Cancelada' ? 'badge-danger' : 'badge-success';
                        tr.innerHTML = `
                            <td><strong>${sale.folio}</strong></td>
                            <td>${this.formatDateTimeShort(sale.created_at)}</td>
                            <td>${sale.customer_name || 'Público general'}</td>
                            <td>$${this.formatMoney(sale.total)}</td>
                            <td><span class="badge badge-secondary">${sale.payment_method}</span></td>
                            <td><span class="badge ${statusClass}">${sale.status}</span></td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            }
        }

        // Renderizar tabla órdenes
        if (ordersSection && !ordersSection.hidden) {
            const tbody = document.getElementById('reports-orders-tbody');
            if (tbody) {
                tbody.innerHTML = '';
                if (!data.orders || data.orders.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay órdenes registradas en este período</td></tr>';
                } else {
                    data.orders.forEach(order => {
                        const tr = document.createElement('tr');
                        const brandModel = `${order.device_brand || ''} ${order.device_model || ''}`.trim() || 'N/A';
                        const badgeClass = 'status-' + (order.status || '').toLowerCase().replace(/ /g, '-');
                        tr.innerHTML = `
                            <td><strong>${order.folio}</strong></td>
                            <td>${order.customer_name || 'Sin nombre'}</td>
                            <td>${brandModel}</td>
                            <td><span class="badge ${badgeClass}">${order.status}</span></td>
                            <td>$${this.formatMoney(order.total_cost)}</td>
                            <td>$${this.formatMoney(order.remaining_balance)}</td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            }
        }

        // Renderizar tabla abonos
        if (paymentsSection && !paymentsSection.hidden) {
            const tbody = document.getElementById('reports-payments-tbody');
            if (tbody) {
                tbody.innerHTML = '';
                if (!data.orderPayments || data.orderPayments.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay cobros / abonos en este período</td></tr>';
                } else {
                    data.orderPayments.forEach(pay => {
                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td><strong>${pay.order_folio}</strong></td>
                            <td>${this.formatDateTimeShort(pay.created_at)}</td>
                            <td>${pay.order_customer_name || 'Sin nombre'}</td>
                            <td><span class="badge badge-secondary">${pay.payment_method}</span></td>
                            <td>$${this.formatMoney(pay.amount)}</td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            }
        }
    },

    async exportReportPdf() {
        if (!this.currentReportData) {
            alert('Genera primero un reporte para poder exportar.');
            return;
        }

        try {
            await window.api.reports.exportPdf(this.currentReportData);
        } catch (error) {
            console.error('Error al exportar reporte PDF:', error);
            alert('No se pudo generar el archivo PDF: ' + error.message);
        }
    }
};
