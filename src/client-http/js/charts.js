export const chartMethods = {
    renderDashboardChart(days = 15) {
        const container = document.getElementById('overview-chart-container');
        if (!container || !this.dashboardStatsData) return;

        const allSeries = this.dashboardStatsData.series_diarias || [];
        const data = allSeries.slice(-days);

        if (data.length === 0) {
            container.innerHTML = '<div class="dashboard-empty-msg"><i class="fa-solid fa-chart-column"></i> Sin datos en el rango de fechas</div>';
            return;
        }

        const chartType = this.currentChartType || 'line';

        const width = 750;
        const height = 280;
        const padding = { top: 25, right: 45, bottom: 35, left: 55 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const maxIncome = Math.max(...data.map(d => d.total_income), 100);
        const maxJobs = Math.max(...data.map(d => Math.max(d.created_jobs, d.delivered_jobs)), 5);

        // Redondear máximos para escalas legibles
        const roundedMaxIncome = Math.ceil(maxIncome / 100) * 100;
        const roundedMaxJobs = Math.ceil(maxJobs / 5) * 5;

        // Generar SVG
        let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" width="100%" height="100%">`;
        
        // Definir gradientes
        svg += `
            <defs>
                <linearGradient id="income-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--primary-color)" stop-opacity="0.22" />
                    <stop offset="100%" stop-color="var(--primary-color)" stop-opacity="0.00" />
                </linearGradient>
            </defs>
        `;

        // 1. Dibujar líneas de cuadrícula horizontales (4 divisiones)
        const gridDivisions = 4;
        for (let i = 0; i <= gridDivisions; i++) {
            const y = padding.top + (i / gridDivisions) * chartHeight;
            svg += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" class="chart-grid-line" />`;
            
            // Etiquetas Y izquierda (Ingresos)
            const incomeVal = roundedMaxIncome * (1 - i / gridDivisions);
            svg += `<text x="${padding.left - 10}" y="${y + 4}" text-anchor="end" class="chart-axis-text">$${Math.round(incomeVal)}</text>`;
            
            // Etiquetas Y derecha (Trabajos)
            const jobsVal = roundedMaxJobs * (1 - i / gridDivisions);
            svg += `<text x="${width - padding.right + 10}" y="${y + 4}" text-anchor="start" class="chart-axis-text">${Math.round(jobsVal)}</text>`;
        }

        // Calcular puntos
        const n = data.length;
        const points = data.map((d, i) => {
            const x = chartType === 'bar'
                ? padding.left + (i + 0.5) * (chartWidth / n)
                : (n > 1 ? padding.left + (i / (n - 1)) * chartWidth : padding.left + chartWidth / 2);
            const yIncome = padding.top + (1 - d.total_income / roundedMaxIncome) * chartHeight;
            const yCreated = padding.top + (1 - d.created_jobs / roundedMaxJobs) * chartHeight;
            const yDelivered = padding.top + (1 - d.delivered_jobs / roundedMaxJobs) * chartHeight;
            return { x, yIncome, yCreated, yDelivered, raw: d };
        });

        if (chartType === 'bar') {
            // Dibujar barras agrupadas
            const segmentWidth = chartWidth / n;
            const groupWidth = segmentWidth * 0.72;
            const barWidth = groupWidth / 3;

            points.forEach((p, i) => {
                const d = p.raw;
                const hIncome = Math.max(0, chartHeight * (d.total_income / roundedMaxIncome));
                const hCreated = Math.max(0, chartHeight * (d.created_jobs / roundedMaxJobs));
                const hDelivered = Math.max(0, chartHeight * (d.delivered_jobs / roundedMaxJobs));

                const xIncome = p.x - groupWidth / 2;
                const xCreated = xIncome + barWidth;
                const xDelivered = xCreated + barWidth;

                const yIncomeBar = padding.top + chartHeight - hIncome;
                const yCreatedBar = padding.top + chartHeight - hCreated;
                const yDeliveredBar = padding.top + chartHeight - hDelivered;

                // Barra 1: Ingresos
                if (hIncome > 0) {
                    svg += `<rect x="${xIncome}" y="${yIncomeBar}" width="${barWidth - 1.5}" height="${hIncome}" fill="var(--primary-color)" rx="1.5" class="chart-bar bar-income" style="transition: all 0.3s ease;" />`;
                }
                // Barra 2: Ingresados
                if (hCreated > 0) {
                    svg += `<rect x="${xCreated}" y="${yCreatedBar}" width="${barWidth - 1.5}" height="${hCreated}" fill="var(--warning)" rx="1.5" class="chart-bar bar-created" style="transition: all 0.3s ease;" />`;
                }
                // Barra 3: Entregados
                if (hDelivered > 0) {
                    svg += `<rect x="${xDelivered}" y="${yDeliveredBar}" width="${barWidth - 1.5}" height="${hDelivered}" fill="var(--success)" rx="1.5" class="chart-bar bar-delivered" style="transition: all 0.3s ease;" />`;
                }
            });
        } else {
            // 2. Dibujar área de Ingresos con gradiente
            let areaPath = `M ${points[0].x} ${height - padding.bottom}`;
            points.forEach(p => {
                areaPath += ` L ${p.x} ${p.yIncome}`;
            });
            areaPath += ` L ${points[n-1].x} ${height - padding.bottom} Z`;
            svg += `<path d="${areaPath}" fill="url(#income-gradient)" />`;

            // 3. Dibujar líneas de los gráficos
            let pathIncome = `M ${points[0].x} ${points[0].yIncome}`;
            let pathCreated = `M ${points[0].x} ${points[0].yCreated}`;
            let pathDelivered = `M ${points[0].x} ${points[0].yDelivered}`;
            
            for (let i = 1; i < n; i++) {
                pathIncome += ` L ${points[i].x} ${points[i].yIncome}`;
                pathCreated += ` L ${points[i].x} ${points[i].yCreated}`;
                pathDelivered += ` L ${points[i].x} ${points[i].yDelivered}`;
            }

            svg += `<path d="${pathIncome}" class="chart-line line-income" />`;
            svg += `<path d="${pathCreated}" class="chart-line line-created" />`;
            svg += `<path d="${pathDelivered}" class="chart-line line-delivered" />`;

            // 5. Dibujar los puntos del gráfico
            points.forEach((p, i) => {
                svg += `<circle cx="${p.x}" cy="${p.yIncome}" r="3.5" class="chart-point point-income" data-idx="${i}" />`;
                svg += `<circle cx="${p.x}" cy="${p.yCreated}" r="3" class="chart-point point-created" data-idx="${i}" />`;
                svg += `<circle cx="${p.x}" cy="${p.yDelivered}" r="3" class="chart-point point-delivered" data-idx="${i}" />`;
            });
        }

        // 4. Dibujar etiquetas del eje X (Fechas)
        const labelInterval = days === 30 ? 2 : 1;
        points.forEach((p, i) => {
            if (i % labelInterval === 0) {
                svg += `<text x="${p.x}" y="${height - padding.bottom + 18}" text-anchor="middle" class="chart-axis-text">${p.raw.formatted_date}</text>`;
                svg += `<line x1="${p.x}" y1="${height - padding.bottom}" x2="${p.x}" y2="${height - padding.bottom + 4}" class="chart-axis-line" />`;
            }
        });

        // Eje X basal
        svg += `<line x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${height - padding.bottom}" class="chart-axis-line" />`;

        // 6. Elementos interactivos del Tooltip
        svg += `<line id="chart-guide-line" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3 3" style="display:none;" />`;
        svg += `<circle id="chart-focus-income" r="6" class="chart-point point-income" style="display:none; pointer-events:none;" />`;
        svg += `<circle id="chart-focus-created" r="5" class="chart-point point-created" style="display:none; pointer-events:none;" />`;
        svg += `<circle id="chart-focus-delivered" r="5" class="chart-point point-delivered" style="display:none; pointer-events:none;" />`;
        
        // Caja de Tooltip flotante
        svg += `
            <g id="chart-tooltip" style="display:none; pointer-events:none; z-index: 100;">
                <rect class="chart-tooltip-frame" width="160" height="84" />
                <text class="chart-tooltip-text chart-tooltip-title" x="12" y="20">Fecha</text>
                <text class="chart-tooltip-text" x="12" y="40">
                    <tspan fill="var(--text-muted)">Ingresos: </tspan>
                    <tspan id="tooltip-val-income" class="chart-tooltip-value" fill="var(--primary-color)">$0.00</tspan>
                </text>
                <text class="chart-tooltip-text" x="12" y="56">
                    <tspan fill="var(--text-muted)">Ingresados: </tspan>
                    <tspan id="tooltip-val-created" fill="var(--warning)" font-weight="600">0</tspan>
                </text>
                <text class="chart-tooltip-text" x="12" y="72">
                    <tspan fill="var(--text-muted)">Entregados: </tspan>
                    <tspan id="tooltip-val-delivered" fill="var(--success)" font-weight="600">0</tspan>
                </text>
            </g>
        `;

        // 7. Zonas de hover vertical
        if (chartType === 'bar') {
            const sliceWidth = chartWidth / n;
            data.forEach((d, i) => {
                const xStart = padding.left + i * sliceWidth;
                const w = sliceWidth;
                svg += `
                    <rect 
                        x="${xStart}" 
                        y="${padding.top}" 
                        width="${w}" 
                        height="${chartHeight}" 
                        fill="transparent" 
                        style="cursor:crosshair;" 
                        onmouseenter="app.showChartTooltip(${i}, ${JSON.stringify(points[i]).replace(/"/g, '&quot;')})"
                        onmousemove="app.moveChartTooltip(${i})"
                        onmouseleave="app.hideChartTooltip()"
                    />
                `;
            });
        } else {
            const sliceWidth = chartWidth / (n - 1);
            data.forEach((d, i) => {
                let xStart;
                if (i === 0) {
                    xStart = padding.left;
                } else {
                    xStart = points[i].x - sliceWidth / 2;
                }
                
                let xEnd;
                if (i === n - 1) {
                    xEnd = width - padding.right;
                } else {
                    xEnd = points[i].x + sliceWidth / 2;
                }
                
                const w = xEnd - xStart;
                
                svg += `
                    <rect 
                        x="${xStart}" 
                        y="${padding.top}" 
                        width="${w}" 
                        height="${chartHeight}" 
                        fill="transparent" 
                        style="cursor:crosshair;" 
                        onmouseenter="app.showChartTooltip(${i}, ${JSON.stringify(points[i]).replace(/"/g, '&quot;')})"
                        onmousemove="app.moveChartTooltip(${i})"
                        onmouseleave="app.hideChartTooltip()"
                    />
                `;
            });
        }

        svg += '</svg>';
        container.innerHTML = svg;
    },

    showChartTooltip(idx, p) {
        const guideLine = document.getElementById('chart-guide-line');
        const tooltip = document.getElementById('chart-tooltip');
        
        const focusIncome = document.getElementById('chart-focus-income');
        const focusCreated = document.getElementById('chart-focus-created');
        const focusDelivered = document.getElementById('chart-focus-delivered');

        if (guideLine) {
            guideLine.setAttribute('x1', p.x);
            guideLine.setAttribute('x2', p.x);
            guideLine.style.display = 'block';
        }

        if (focusIncome) {
            focusIncome.setAttribute('cx', p.x);
            focusIncome.setAttribute('cy', p.yIncome);
            focusIncome.style.display = 'block';
        }
        if (focusCreated) {
            focusCreated.setAttribute('cx', p.x);
            focusCreated.setAttribute('cy', p.yCreated);
            focusCreated.style.display = 'block';
        }
        if (focusDelivered) {
            focusDelivered.setAttribute('cx', p.x);
            focusDelivered.setAttribute('cy', p.yDelivered);
            focusDelivered.style.display = 'block';
        }

        // Set content
        const title = tooltip.querySelector('.chart-tooltip-title');
        title.textContent = p.raw.formatted_date;

        document.getElementById('tooltip-val-income').textContent = `$${this.formatMoney(p.raw.total_income)}`;
        document.getElementById('tooltip-val-created').textContent = p.raw.created_jobs;
        document.getElementById('tooltip-val-delivered').textContent = p.raw.delivered_jobs;

        let tooltipX = p.x + 15;
        if (tooltipX + 160 > 750) {
            tooltipX = p.x - 175;
        }
        
        let tooltipY = Math.min(p.yIncome, p.yCreated, p.yDelivered) - 35;
        tooltipY = Math.max(10, Math.min(tooltipY, 280 - 84 - 10));

        tooltip.setAttribute('transform', `translate(${tooltipX}, ${tooltipY})`);
        tooltip.style.display = 'block';
    },

    moveChartTooltip(idx) {
        // Fijado por pasos sobre los puntos de fecha.
    },

    hideChartTooltip() {
        const guideLine = document.getElementById('chart-guide-line');
        const tooltip = document.getElementById('chart-tooltip');
        
        const focusIncome = document.getElementById('chart-focus-income');
        const focusCreated = document.getElementById('chart-focus-created');
        const focusDelivered = document.getElementById('chart-focus-delivered');

        if (guideLine) guideLine.style.display = 'none';
        if (tooltip) tooltip.style.display = 'none';
        
        if (focusIncome) focusIncome.style.display = 'none';
        if (focusCreated) focusCreated.style.display = 'none';
        if (focusDelivered) focusDelivered.style.display = 'none';
    },

    highlightPieSegment(method, highlight) {
        const segments = document.querySelectorAll('#payment-methods-list .pie-segment');
        segments.forEach(seg => {
            if (seg.getAttribute('data-method') === method) {
                if (highlight) {
                    seg.classList.add('is-highlighted');
                } else {
                    seg.classList.remove('is-highlighted');
                }
            }
        });
    }
};
