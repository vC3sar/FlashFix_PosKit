const { getDb } = require('./database');
const dayjs = require('dayjs');

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100) / 100;
}

/**
 * Obtiene el conjunto completo de estadísticas para la visión general.
 */
async function getDashboardStats() {
    const db = getDb();
    const nowISO = dayjs().toISOString();
    const startDateISO = dayjs().subtract(30, 'day').startOf('day').toISOString();
    const startOfMonthISO = dayjs().startOf('month').toISOString();

    // 1. KPIs Financieros — Caja del mes actual (del día 1 al día de hoy)
    const salesTotalQuery = db.prepare(
        "SELECT COALESCE(SUM(total), 0) AS total FROM sales WHERE status = 'Completada' AND datetime(created_at) >= datetime(?)"
    );
    const paymentsTotalQuery = db.prepare(
        "SELECT COALESCE(SUM(amount), 0) AS total FROM order_payments WHERE datetime(created_at) >= datetime(?)"
    );
    const pendingBalanceQuery = db.prepare("SELECT COALESCE(SUM(remaining_balance), 0) AS total FROM orders WHERE trashed_at IS NULL AND status != 'Cancelado'");
    
    const salesTotal = normalizeMoney(salesTotalQuery.get(startOfMonthISO)?.total || 0);
    const paymentsTotal = normalizeMoney(paymentsTotalQuery.get(startOfMonthISO)?.total || 0);
    const cajaTotal = normalizeMoney(salesTotal + paymentsTotal);
    const saldoPendiente = normalizeMoney(pendingBalanceQuery.get()?.total || 0);

    // 2. Trabajos Activos (En taller, excluye Entregados, Cancelados y Papelera)
    const activeJobsQuery = db.prepare("SELECT COUNT(*) AS count FROM orders WHERE trashed_at IS NULL AND status NOT IN ('Entregado', 'Cancelado')");
    const trabajosActivos = activeJobsQuery.get()?.count || 0;

    // 3. Estadísticas de Garantías (Incluye archivadas, excluye papelera)
    const activeWarrantiesQuery = db.prepare(`
        SELECT COUNT(*) AS count 
        FROM orders 
        WHERE status = 'Entregado' 
          AND trashed_at IS NULL 
          AND warranty_needs_update = 0 
          AND delivered_at IS NOT NULL 
          AND warranty_until IS NOT NULL 
          AND datetime(warranty_until) > datetime(?)
    `);
    const expiredWarrantiesQuery = db.prepare(`
        SELECT COUNT(*) AS count 
        FROM orders 
        WHERE status = 'Entregado' 
          AND trashed_at IS NULL 
          AND warranty_needs_update = 0 
          AND delivered_at IS NOT NULL 
          AND warranty_until IS NOT NULL 
          AND datetime(warranty_until) <= datetime(?)
    `);
    const pendingUpdateWarrantiesQuery = db.prepare(`
        SELECT COUNT(*) AS count 
        FROM orders 
        WHERE status = 'Entregado' 
          AND trashed_at IS NULL 
          AND warranty_needs_update = 1
    `);

    const garantiasVigentes = activeWarrantiesQuery.get(nowISO)?.count || 0;
    const garantiasVencidas = expiredWarrantiesQuery.get(nowISO)?.count || 0;
    const garantiasPendientes = pendingUpdateWarrantiesQuery.get()?.count || 0;

    // 4. Próximas 5 garantías a vencer (Vigentes ordenadas por vencimiento ascendente)
    const expiringSoonQuery = db.prepare(`
        SELECT id, folio, customer_name, customer_phone, device_brand, device_model, warranty_until, delivered_at
        FROM orders 
        WHERE status = 'Entregado' 
          AND trashed_at IS NULL 
          AND warranty_needs_update = 0 
          AND delivered_at IS NOT NULL 
          AND warranty_until IS NOT NULL 
          AND datetime(warranty_until) > datetime(?)
        ORDER BY datetime(warranty_until) ASC 
        LIMIT 5
    `);
    const proximasGarantias = expiringSoonQuery.all(nowISO).map(order => {
        const diff = dayjs(order.warranty_until).diff(dayjs(), 'day');
        return {
            ...order,
            days_left: isNaN(diff) ? 0 : Math.max(0, diff)
        };
    });

    // 4b. Próximos por entregar: órdenes listas para entregar (ordenadas por fecha de creación ascendente)
    const readyToDeliverQuery = db.prepare(`
        SELECT id, folio, customer_name, customer_phone, device_brand, device_model, 
               created_at, total_cost, remaining_balance
        FROM orders 
        WHERE status = 'Listo para entregar' 
          AND trashed_at IS NULL
        ORDER BY datetime(created_at) ASC
        LIMIT 8
    `);
    const proximosEntregas = readyToDeliverQuery.all().map(order => {
        const diff = dayjs().diff(dayjs(order.created_at), 'day');
        return {
            ...order,
            days_waiting: isNaN(diff) ? 0 : Math.max(0, diff)
        };
    });

    // 5. Desglose de métodos de pago en ventas directas completadas
    const paymentMethodsQuery = db.prepare(`
        SELECT payment_method, COALESCE(SUM(total), 0) AS total 
        FROM sales 
        WHERE status = 'Completada' 
        GROUP BY payment_method
    `);
    const ventasPorMetodo = paymentMethodsQuery.all().map(row => ({
        method: row.payment_method,
        total: normalizeMoney(row.total)
    }));

    // 6. Distribución de órdenes por estado (Excluyendo archivadas y papelera)
    const ordersByStatusQuery = db.prepare(`
        SELECT status, COUNT(*) AS count 
        FROM orders 
        WHERE trashed_at IS NULL AND archived_at IS NULL
        GROUP BY status
    `);
    const trabajosPorEstado = ordersByStatusQuery.all();

    // 7. Tops de reparación (Excluyendo archivadas y papelera)
    // Se usa TRIM() en todos los campos de texto para normalizar espacios y evitar duplicados
    const topBrandsQuery = db.prepare(`
        SELECT TRIM(device_brand) AS name, COUNT(*) AS count 
        FROM orders 
        WHERE trashed_at IS NULL AND archived_at IS NULL AND TRIM(device_brand) != ''
        GROUP BY TRIM(device_brand) 
        ORDER BY count DESC 
        LIMIT 5
    `);
    const topModelsQuery = db.prepare(`
        SELECT (TRIM(device_brand) || ' ' || TRIM(device_model)) AS name, COUNT(*) AS count 
        FROM orders 
        WHERE trashed_at IS NULL AND archived_at IS NULL AND TRIM(device_model) != ''
        GROUP BY TRIM(device_brand), TRIM(device_model) 
        ORDER BY count DESC 
        LIMIT 5
    `);
    const topTypesQuery = db.prepare(`
        SELECT TRIM(device_type) AS name, COUNT(*) AS count 
        FROM orders 
        WHERE trashed_at IS NULL AND archived_at IS NULL AND TRIM(device_type) != ''
        GROUP BY TRIM(device_type) 
        ORDER BY count DESC 
        LIMIT 5
    `);

    const topMarcas = topBrandsQuery.all();
    const topModelos = topModelsQuery.all();
    const topTipos = topTypesQuery.all();

    // 8. Series Temporales Diarias (Últimos 30 días)
    const ordersCreatedDaily = db.prepare(`
        SELECT substr(created_at, 1, 10) AS date, COUNT(*) AS count 
        FROM orders 
        WHERE trashed_at IS NULL AND status != 'Cancelado' AND datetime(created_at) >= datetime(?)
        GROUP BY date
    `).all(startDateISO);

    const ordersDeliveredDaily = db.prepare(`
        SELECT substr(delivered_at, 1, 10) AS date, COUNT(*) AS count 
        FROM orders 
        WHERE status = 'Entregado' AND trashed_at IS NULL AND datetime(delivered_at) >= datetime(?)
        GROUP BY date
    `).all(startDateISO);

    const salesDailyIncome = db.prepare(`
        SELECT substr(created_at, 1, 10) AS date, COALESCE(SUM(total), 0) AS total 
        FROM sales 
        WHERE status = 'Completada' AND datetime(created_at) >= datetime(?)
        GROUP BY date
    `).all(startDateISO);

    const orderPaymentsDailyIncome = db.prepare(`
        SELECT substr(created_at, 1, 10) AS date, COALESCE(SUM(amount), 0) AS total 
        FROM order_payments 
        WHERE datetime(created_at) >= datetime(?)
        GROUP BY date
    `).all(startDateISO);

    // Mapear series temporales para asegurar que todos los días en el rango existen (incluso con valores en 0)
    const dailySeries = [];
    for (let i = 29; i >= 0; i--) {
        const d = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
        
        const created = ordersCreatedDaily.find(r => r.date === d)?.count || 0;
        const delivered = ordersDeliveredDaily.find(r => r.date === d)?.count || 0;
        const salesIncome = normalizeMoney(salesDailyIncome.find(r => r.date === d)?.total || 0);
        const paymentsIncome = normalizeMoney(orderPaymentsDailyIncome.find(r => r.date === d)?.total || 0);
        const totalIncome = normalizeMoney(salesIncome + paymentsIncome);

        dailySeries.push({
            date: d,
            formatted_date: dayjs(d).format('DD/MM'),
            created_jobs: created,
            delivered_jobs: delivered,
            sales_income: salesIncome,
            payments_income: paymentsIncome,
            total_income: totalIncome
        });
    }

    return {
        kpis: {
            caja_total: cajaTotal,
            ventas_directas: salesTotal,
            abonos_ordenes: paymentsTotal,
            saldo_pendiente: saldoPendiente,
            trabajos_activos: trabajosActivos,
            garantias_vigentes: garantiasVigentes,
            garantias_vencidas: garantiasVencidas,
            garantias_pendientes: garantiasPendientes
        },
        proximas_garantias: proximasGarantias,
        proximos_entregas: proximosEntregas,
        ventas_por_metodo: ventasPorMetodo,
        trabajos_por_estado: trabajosPorEstado,
        tops: {
            marcas: topMarcas,
            modelos: topModelos,
            tipos: topTipos
        },
        series_diarias: dailySeries
    };
}

module.exports = {
    getDashboardStats
};
