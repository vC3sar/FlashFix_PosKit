export const dashboardMethods = {
    dashboardStatsData: null,

    async loadDashboardStats() {
        try {
            document.getElementById('overview-chart-container').innerHTML = '<div class="chart-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Cargando estadísticas...</div>';
            
            const stats = await window.api.stats.getDashboardStats();
            this.dashboardStatsData = stats;

            // KPIs principales
            const useCompact = this.getPreference ? this.getPreference('compactCurrency', '0') === '1' : false;
            const moneyFormatter = (val) => useCompact ? this.formatCompactMoney(val) : this.formatMoney(val);

            document.getElementById('val-kpi-caja').textContent = `$${moneyFormatter(stats.kpis.caja_total)}`;
            document.getElementById('sub-kpi-caja').textContent = `Ventas: $${this.formatCompactMoney(stats.kpis.ventas_directas)} | Abonos: $${this.formatCompactMoney(stats.kpis.abonos_ordenes)}`;
            
            document.getElementById('val-kpi-saldo').textContent = `$${moneyFormatter(stats.kpis.saldo_pendiente)}`;
            document.getElementById('val-kpi-trabajos').textContent = stats.kpis.trabajos_activos;
            
            document.getElementById('val-kpi-garantias').textContent = stats.kpis.garantias_vigentes;
            document.getElementById('sub-kpi-garantias').textContent = `Vencidas: ${stats.kpis.garantias_vencidas} | Pendientes: ${stats.kpis.garantias_pendientes}`;

            // Desgloses y Distribuciones
            this.renderDashboardPayments();
            this.renderDashboardStatus();

            // Gráfico histórico diario (por defecto 15 días, según preferencia de usuario)
            const activeToggle = document.querySelector('.btn-chart-toggle.active');
            const days = activeToggle ? parseInt(activeToggle.dataset.days) : 15;
            this.renderDashboardChart(days);

            // Garantías próximas a vencer
            this.renderDashboardWarranties();

            // Próximos por entregar
            this.renderDashboardReadyToDeliver();

            // Tops de marcas, modelos y tipos
            const activeTopTab = document.querySelector('#view-overview .tab-sub-btn[data-top].active');
            const topType = activeTopTab ? activeTopTab.dataset.top : 'marcas';
            this.renderDashboardTops(topType);

        } catch (error) {
            console.error('Error al cargar estadísticas del dashboard:', error);
            document.getElementById('overview-chart-container').innerHTML = `
                <div class="chart-loading text-danger">
                    <i class="fa-solid fa-circle-exclamation"></i> 
                    Error al cargar las estadísticas: ${error.message}
                </div>
            `;
        }
    },

    renderDashboardPayments() {
        const listContainer = document.getElementById('payment-methods-list');
        if (!listContainer) return;

        const salesByMethod = this.dashboardStatsData?.ventas_por_metodo || [];
        const totalSales = salesByMethod.reduce((sum, item) => sum + item.total, 0);

        if (salesByMethod.length === 0) {
            listContainer.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-wallet"></i> Sin ventas en el sistema</div>';
            return;
        }

        const viewType = this.currentPaymentViewType || 'list';

        const methodIcons = {
            'Efectivo': 'fa-solid fa-money-bill-1-wave',
            'Transferencia': 'fa-solid fa-building-columns',
            'Tarjeta': 'fa-solid fa-credit-card',
            'Mixto': 'fa-solid fa-money-bill-transfer'
        };

        if (viewType === 'pie') {
            const methodColorsHex = {
                'Efectivo': 'var(--success)',
                'Transferencia': 'var(--primary-color)',
                'Tarjeta': 'var(--info)',
                'Mixto': 'var(--warning)'
            };

            const radius = 36;
            const circumference = 2 * Math.PI * radius; // 226.195
            let accumulatedPercentage = 0;
            let circlesHtml = '';
            let legendHtml = '';

            salesByMethod.forEach(item => {
                const pct = totalSales > 0 ? (item.total / totalSales) * 100 : 0;
                if (pct === 0) return;

                const strokeLength = (pct / 100) * circumference;
                const strokeOffset = - (accumulatedPercentage / 100) * circumference;
                const color = methodColorsHex[item.method] || 'var(--primary-color)';
                const icon = methodIcons[item.method] || 'fa-solid fa-wallet';

                circlesHtml += `
                    <circle 
                        cx="80" 
                        cy="80" 
                        r="${radius}" 
                        fill="transparent" 
                        stroke="${color}" 
                        stroke-width="72" 
                        stroke-dasharray="${strokeLength} ${circumference}" 
                        stroke-dashoffset="${strokeOffset}" 
                        transform="rotate(-90 80 80)"
                        class="pie-segment"
                        data-method="${item.method}"
                        title="${item.method}: $${this.formatMoney(item.total)} (${pct.toFixed(1)}%)"
                    />
                `;

                legendHtml += `
                    <div class="pie-legend-item" 
                         style="cursor: pointer;"
                         onmouseenter="app.highlightPieSegment('${item.method}', true)" 
                         onmouseleave="app.highlightPieSegment('${item.method}', false)">
                        <span class="pie-legend-color" style="background-color: ${color}"></span>
                        <div class="pie-legend-info">
                            <span class="pie-legend-name"><i class="${icon}"></i> ${item.method}</span>
                            <span class="pie-legend-value">$${this.formatMoney(item.total)} (${pct.toFixed(1)}%)</span>
                        </div>
                    </div>
                `;

                accumulatedPercentage += pct;
            });

            listContainer.innerHTML = `
                <div class="pie-chart-container">
                    <div class="pie-chart-svg-wrapper">
                        <svg viewBox="0 0 160 160" width="100%" height="100%">
                            ${circlesHtml}
                        </svg>
                    </div>
                    <div class="pie-chart-legend">
                        ${legendHtml}
                    </div>
                </div>
            `;
        } else {
            let html = '';
            salesByMethod.forEach(item => {
                const pct = totalSales > 0 ? (item.total / totalSales) * 100 : 0;
                const icon = methodIcons[item.method] || 'fa-solid fa-wallet';
                html += `
                    <div class="distribution-item">
                        <div class="distribution-item-info">
                            <span class="distribution-item-name"><i class="${icon}"></i> ${item.method}</span>
                            <span class="distribution-item-value">$${this.formatMoney(item.total)} (${pct.toFixed(1)}%)</span>
                        </div>
                        <div class="distribution-bar-track">
                            <div class="distribution-bar-fill bar-primary" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
            });
            listContainer.innerHTML = html;
        }
    },

    renderDashboardStatus() {
        const listContainer = document.getElementById('status-distribution-list');
        if (!listContainer) return;

        const statusCounts = this.dashboardStatsData?.trabajos_por_estado || [];
        const totalJobs = statusCounts.reduce((sum, item) => sum + item.count, 0);

        if (statusCounts.length === 0) {
            listContainer.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-list-check"></i> Sin trabajos activos en taller</div>';
            return;
        }

        let html = '';
        const statusColors = {
            'Recibido': 'bar-income',
            'En revisión': 'bar-pending',
            'En reparación': 'bar-active',
            'Listo para entregar': 'bar-success',
            'Entregado': 'bar-success',
            'En garantía': 'bar-accent',
            'Cancelado': 'bar-accent'
        };

        statusCounts.forEach(item => {
            const pct = totalJobs > 0 ? (item.count / totalJobs) * 100 : 0;
            const colorClass = statusColors[item.status] || 'bar-income';

            html += `
                <div class="distribution-item">
                    <div class="distribution-item-info">
                        <span class="distribution-item-name">${item.status}</span>
                        <span class="distribution-item-value">${item.count} (${pct.toFixed(1)}%)</span>
                    </div>
                    <div class="distribution-bar-track">
                        <div class="distribution-bar-fill ${colorClass}" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        });

        listContainer.innerHTML = html;
    },

    renderDashboardWarranties() {
        const tbody = document.getElementById('expiring-warranties-tbody');
        if (!tbody) return;

        const list = this.dashboardStatsData?.proximas_garantias || [];
        if (list.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="dashboard-empty-msg">
                            <i class="fa-solid fa-shield-halved"></i>
                            Sin garantías vigentes en este momento
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        list.forEach(order => {
            const daysLeft = order.days_left;
            
            // Determinar color del badge según los días restantes
            let badgeColor = 'warranty-vigente'; // Seguro (> 7 días)
            if (daysLeft <= 3) {
                badgeColor = 'warranty-vencida'; // Crítico (rojo)
            } else if (daysLeft <= 7) {
                badgeColor = 'warranty-pendiente'; // Advertencia (amarillo)
            }
            
            html += `
                <tr>
                    <td><span class="folio-badge">${order.folio}</span></td>
                    <td class="customer-cell-name">${order.customer_name || 'Sin nombre'}</td>
                    <td class="device-name">${order.device_brand} ${order.device_model}</td>
                    <td>${this.formatDateShort(order.warranty_until)}</td>
                    <td><span class="badge ${badgeColor}">${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}</span></td>
                    <td>
                        <button class="btn btn-sm btn-secondary btn-table-action" onclick="app.viewOrderDetailFromDashboard(${order.id})">
                            <i class="fa-solid fa-eye"></i> Ver
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    },

    renderDashboardReadyToDeliver() {
        const tbody = document.getElementById('ready-to-deliver-tbody');
        if (!tbody) return;

        const list = this.dashboardStatsData?.proximos_entregas || [];
        if (list.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="dashboard-empty-msg">
                            <i class="fa-solid fa-box-open"></i>
                            No hay equipos listos para entregar en este momento
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        list.forEach(order => {
            const daysWaiting = order.days_waiting;
            let waitBadge = 'badge-info';
            if (daysWaiting >= 7)  waitBadge = 'badge-error';
            else if (daysWaiting >= 3) waitBadge = 'badge-warning';

            const hasBalance = order.remaining_balance > 0;
            const balanceHtml = hasBalance
                ? `<span class="text-warning"><strong>$${this.formatMoney(order.remaining_balance)}</strong></span>`
                : `<span class="text-success"><i class="fa-solid fa-check"></i> Liquidado</span>`;

            html += `
                <tr>
                    <td><strong>${order.folio}</strong></td>
                    <td>${order.customer_name || 'Sin nombre'}</td>
                    <td>${order.customer_phone || '—'}</td>
                    <td>${order.device_brand} ${order.device_model}</td>
                    <td><span class="badge ${waitBadge}">${daysWaiting === 0 ? 'Hoy' : daysWaiting === 1 ? '1 día' : `${daysWaiting} días`}</span></td>
                    <td>${balanceHtml}</td>
                    <td>
                        <button class="btn btn-sm btn-secondary btn-table-action" onclick="app.viewOrderDetailFromDashboard(${order.id})">
                            <i class="fa-solid fa-eye"></i> Ver
                        </button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    },

    renderDashboardTops(type = 'marcas') {
        const container = document.getElementById('tops-list-content');
        if (!container) return;

        let list = [];
        if (type === 'marcas') {
            list = this.dashboardStatsData?.tops?.marcas || [];
        } else if (type === 'modelos') {
            list = this.dashboardStatsData?.tops?.modelos || [];
        } else if (type === 'tipos') {
            list = this.dashboardStatsData?.tops?.tipos || [];
        }

        if (list.length === 0) {
            container.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-fire"></i> Sin datos registrados</div>';
            return;
        }

        let html = '';
        list.forEach((item, index) => {
            const rank = index + 1;
            const iconHtml = this.getDashboardItemIcon(item.name, type);
            html += `
                <div class="top-item">
                    <div class="top-item-left">
                        <span class="top-rank rank-${rank}">${rank}</span>
                        ${iconHtml}
                        <span class="top-name" title="${item.name}">${item.name}</span>
                    </div>
                    <span class="top-count-badge">${item.count} ${item.count === 1 ? 'trabajo' : 'trabajos'}</span>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    getDashboardItemIcon(name, type) {
        const cleanName = (name || '').trim();
        const lower = cleanName.toLowerCase();
        
        if (type === 'tipos') {
            const iconMap = {
                'celular': 'fa-solid fa-mobile-screen-button',
                'telefono': 'fa-solid fa-mobile-screen-button',
                'tablet': 'fa-solid fa-tablet-screen-button',
                'ipad': 'fa-solid fa-tablet-screen-button',
                'laptop': 'fa-solid fa-laptop',
                'computadora': 'fa-solid fa-laptop',
                'pc': 'fa-solid fa-desktop',
                'reloj': 'fa-solid fa-stopwatch',
                'smartwatch': 'fa-solid fa-stopwatch',
                'consola': 'fa-solid fa-gamepad',
                'nintendo': 'fa-solid fa-gamepad',
                'playstation': 'fa-solid fa-gamepad',
                'xbox': 'fa-solid fa-gamepad'
            };
            
            let matchedIcon = 'fa-solid fa-screwdriver-wrench';
            for (const key in iconMap) {
                if (lower.includes(key)) {
                    matchedIcon = iconMap[key];
                    break;
                }
            }
            return `<span class="top-item-icon-wrapper type-icon"><i class="${matchedIcon}"></i></span>`;
        }
        
        // Brand logo matching
        if (lower.includes('apple') || lower.includes('iphone') || lower.includes('ipad')) {
            return `<span class="top-item-icon-wrapper brand-apple"><i class="fa-brands fa-apple"></i></span>`;
        }
        
        if (lower.includes('samsung')) {
            return `
                <span class="top-item-icon-wrapper brand-samsung-svg">
                    <svg viewBox="0 0 24 24">
                        <ellipse cx="12" cy="12" rx="11" ry="6.2" fill="#0A52D5" transform="rotate(-10 12 12)"/>
                        <text x="12" y="14" fill="#ffffff" font-size="3" font-family="Impact, Arial Black, sans-serif" font-weight="900" text-anchor="middle" letter-spacing="0.2">SAMSUNG</text>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('motorola')) {
            return `
                <span class="top-item-icon-wrapper brand-motorola-svg">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="11" fill="#0096cc"/>
                        <path d="M6,16.5 C6,16.5 7.5,10 9,9 C10,8.3 11,10 12,12 C13,10 14,8.3 15,9 C16.5,10 18,16.5 18,16.5 C18,16.5 16.2,16.5 15.5,14.5 C15,13 13.5,11.5 12,14.2 C10.5,11.5 9,13 8.5,14.5 C7.8,16.5 6,16.5 6,16.5 Z" fill="#ffffff"/>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('xiaomi')) {
            return `
                <span class="top-item-icon-wrapper brand-xiaomi-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#ff6900"/>
                        <path d="M 6 8 L 8 8 L 8 16 L 6 16 Z M 9 8 L 14 8 C 15 8 16 9 16 10 L 16 16 L 14 16 L 14 10 L 11 10 L 11 16 L 9 16 Z M 17 8 L 19 8 L 19 16 L 17 16 Z" fill="#ffffff"/>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('huawei')) {
            return `
                <span class="top-item-icon-wrapper brand-huawei-svg">
                    <svg viewBox="0 0 24 24">
                        <g fill="#e60012">
                            <path d="M12,2 C12.5,6 11.5,10 12,12 C12.5,10 11.5,6 12,2 Z"/>
                            <path d="M12,12 C10,10 7,6 5,8 C7,9 9,11 12,12 Z"/>
                            <path d="M12,12 C14,10 17,6 19,8 C17,9 15,11 12,12 Z"/>
                            <path d="M12,12 C9.5,11 6,9 5,12 C7,12.5 9.5,12 12,12 Z"/>
                            <path d="M12,12 C14.5,11 18,9 19,12 C17,12.5 14.5,12 12,12 Z"/>
                        </g>
                    </svg>
                </span>
            `;
        }
        
        if (lower.includes('honor')) {
            return `
                <span class="top-item-icon-wrapper brand-honor-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#000000"/>
                        <text x="12" y="14.5" fill="#ffffff" font-size="4.2" font-family="'Century Gothic', Arial, sans-serif" font-weight="bold" text-anchor="middle" letter-spacing="0.3">HONOR</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('oppo')) {
            return `
                <span class="top-item-icon-wrapper brand-oppo-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#008f53"/>
                        <text x="12" y="15" fill="#ffffff" font-size="5.5" font-family="'Century Gothic', Arial, sans-serif" font-weight="bold" text-anchor="middle" letter-spacing="-0.5">oppo</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('lg')) {
            return `
                <span class="top-item-icon-wrapper brand-lg-svg">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="11" fill="#a50034"/>
                        <circle cx="10" cy="10" r="1.5" fill="#ffffff"/>
                        <path d="M 12 7 L 12 13 L 15 13" stroke="#ffffff" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                        <path d="M 17 12 A 5 5 0 1 1 12 7 L 12 8.5 A 3.5 3.5 0 1 0 15.5 12" fill="#ffffff"/>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('sony')) {
            return `
                <span class="top-item-icon-wrapper brand-sony-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#111111"/>
                        <text x="12" y="15.2" fill="#ffffff" font-size="5" font-family="'Times New Roman', Georgia, serif" font-weight="bold" text-anchor="middle" letter-spacing="0.5">SONY</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('zte')) {
            return `
                <span class="top-item-icon-wrapper brand-zte-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#005ea6"/>
                        <text x="12" y="15.5" fill="#ffffff" font-size="5.8" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle" letter-spacing="0.2">ZTE</text>
                    </svg>
                </span>
            `;
        }

        if (lower.includes('realme')) {
            return `
                <span class="top-item-icon-wrapper brand-realme-svg">
                    <svg viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="#ffc915"/>
                        <text x="12" y="15.5" fill="#000000" font-size="5.2" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle">realme</text>
                    </svg>
                </span>
            `;
        }

        const initial = cleanName.charAt(0).toUpperCase() || '?';
        const colorIndex = Math.abs(cleanName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % 5;
        const gradients = [
            'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            'linear-gradient(135deg, #10b981, #047857)',
            'linear-gradient(135deg, #f59e0b, #b45309)',
            'linear-gradient(135deg, #ec4899, #be185d)',
            'linear-gradient(135deg, #8b5cf6, #6d28d9)'
        ];
        const gradient = gradients[colorIndex];
        return `<span class="top-item-icon-wrapper brand-generic" style="background: ${gradient}">${initial}</span>`;
    },

    getDashboardDate(order) {
        return order?.delivered_at || order?.received_at || order?.created_at || null;
    }
};
