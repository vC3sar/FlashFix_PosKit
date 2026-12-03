const { contextBridge, ipcRenderer, shell } = require('electron');

contextBridge.exposeInMainWorld('api', {
    runtime: {
        isDev: process.env.REPAIRCELL_DEV === '1' || !!process.defaultApp
    },
    orders: {
        list: (filters) => ipcRenderer.invoke('orders:list', filters),
        get: (id) => ipcRenderer.invoke('orders:get', id),
        getByFolio: (folio) => ipcRenderer.invoke('orders:getByFolio', folio),
        create: (data) => ipcRenderer.invoke('orders:create', data),
        update: (id, data) => ipcRenderer.invoke('orders:update', id, data),
        listPayments: (id) => ipcRenderer.invoke('orders:listPayments', id),
        addPayment: (id, data) => ipcRenderer.invoke('orders:addPayment', id, data),
        updatePayment: (id, paymentId, data) => ipcRenderer.invoke('orders:updatePayment', id, paymentId, data),
        payOff: (id) => ipcRenderer.invoke('orders:payOff', id),
        deliver: (id) => ipcRenderer.invoke('orders:deliver', id),
        refreshWarranty: (id) => ipcRenderer.invoke('orders:refreshWarranty', id),
        archive: (id) => ipcRenderer.invoke('orders:archive', id),
        trash: (id) => ipcRenderer.invoke('orders:trash', id),
        restore: (id) => ipcRenderer.invoke('orders:restore', id),
        onPatternCaptured: (callback) => ipcRenderer.on('orders:pattern_captured', (_event, data) => callback(data))
    },
    sales: {
        list: (filters) => ipcRenderer.invoke('sales:list', filters),
        get: (id) => ipcRenderer.invoke('sales:get', id),
        create: (data) => ipcRenderer.invoke('sales:create', data),
        cancel: (id, reason, options) => ipcRenderer.invoke('sales:cancel', id, reason, options),
        createReturn: (saleId, payload) => ipcRenderer.invoke('sales:createReturn', saleId, payload),
        generateTicket: (sale, options) => ipcRenderer.invoke('sales:generateTicket', sale, options),
        printThermal: (sale, options) => ipcRenderer.invoke('sales:printThermal', sale, options),
        openWhatsApp: (sale) => ipcRenderer.invoke('sales:openWhatsApp', sale),
        updateNote: (id, note) => ipcRenderer.invoke('sales:updateNote', id, note)
    },
    printers: {
        list: () => ipcRenderer.invoke('printers:list')
    },
    cashShift: {
        getActive: () => ipcRenderer.invoke('cashShift:getActive'),
        list: (limit) => ipcRenderer.invoke('cashShift:list', limit),
        open: (data) => ipcRenderer.invoke('cashShift:open', data),
        addMovement: (data) => ipcRenderer.invoke('cashShift:addMovement', data),
        getSummary: (shiftId) => ipcRenderer.invoke('cashShift:getSummary', shiftId),
        close: (data) => ipcRenderer.invoke('cashShift:close', data),
        generateCutPdf: (shiftId) => ipcRenderer.invoke('cashShift:generateCutPdf', shiftId)
    },
    customers: {
        list: (filters) => ipcRenderer.invoke('customers:list', filters),
        get: (id) => ipcRenderer.invoke('customers:get', id),
        create: (data) => ipcRenderer.invoke('customers:create', data),
        update: (id, data) => ipcRenderer.invoke('customers:update', id, data),
        delete: (id) => ipcRenderer.invoke('customers:delete', id),
        addPayment: (customerId, payload) => ipcRenderer.invoke('customers:addPayment', customerId, payload)
    },
    posDisplay: {
        update: (payload) => ipcRenderer.invoke('posDisplay:update', payload)
    },
    quotations: {
        list: (filters) => ipcRenderer.invoke('quotations:list', filters),
        get: (id) => ipcRenderer.invoke('quotations:get', id),
        create: (data) => ipcRenderer.invoke('quotations:create', data),
        update: (id, data) => ipcRenderer.invoke('quotations:update', id, data),
        delete: (id) => ipcRenderer.invoke('quotations:delete', id),
        convert: (id, orderId) => ipcRenderer.invoke('quotations:convert', id, orderId),
        openWhatsApp: (quotation) => ipcRenderer.invoke('quotations:openWhatsApp', quotation),
        getWhatsAppLink: (quotation) => ipcRenderer.invoke('quotations:getWhatsAppLink', quotation),
        generateTicket: (quotation) => ipcRenderer.invoke('quotations:generateTicket', quotation)
    },
    inventory: {
        list: (filters) => ipcRenderer.invoke('inventory:list', filters),
        get: (id) => ipcRenderer.invoke('inventory:get', id),
        getByCode: (code) => ipcRenderer.invoke('inventory:getByCode', code),
        create: (data) => ipcRenderer.invoke('inventory:create', data),
        update: (id, data) => ipcRenderer.invoke('inventory:update', id, data),
        delete: (id) => ipcRenderer.invoke('inventory:delete', id),
        getMovements: (productId) => ipcRenderer.invoke('inventory:getMovements', productId),
        adjustStock: (id, quantity, type, concept) => ipcRenderer.invoke('inventory:adjustStock', id, quantity, type, concept)
    },
    inventoryServer: {
        start: () => ipcRenderer.invoke('inventoryServer:start'),
        stop: () => ipcRenderer.invoke('inventoryServer:stop'),
        getStatus: () => ipcRenderer.invoke('inventoryServer:getStatus')
    },
    appServer: {
        start: () => ipcRenderer.invoke('appServer:start'),
        stop: () => ipcRenderer.invoke('appServer:stop'),
        getStatus: () => ipcRenderer.invoke('appServer:getStatus')
    },
    reports: {
        generate: (params) => ipcRenderer.invoke('reports:generate', params),
        exportPdf: (reportData) => ipcRenderer.invoke('reports:exportPdf', reportData)
    },
    maintenance: {
        getCounts: () => ipcRenderer.invoke('maintenance:getCounts'),
        clearOrdersAndSales: () => ipcRenderer.invoke('maintenance:clearOrdersAndSales')
    },
    settings: {
        getAppSettings: () => ipcRenderer.invoke('settings:getAppSettings'),
        update: (updates) => ipcRenderer.invoke('settings:update', updates)
    },
    backup: {
        getSettings: () => ipcRenderer.invoke('backup:getSettings'),
        updateSettings: (updates) => ipcRenderer.invoke('backup:updateSettings', updates),
        createBackup: () => ipcRenderer.invoke('backup:create'),
        listBackups: () => ipcRenderer.invoke('backup:list'),
        restoreBackup: (backupId) => ipcRenderer.invoke('backup:restore', backupId),
        deleteBackup: (backupId) => ipcRenderer.invoke('backup:delete', backupId),
        pruneOldBackups: (maxBackups) => ipcRenderer.invoke('backup:prune', maxBackups),
        chooseDestination: () => ipcRenderer.invoke('backup:chooseDestination'),
        exportData: () => ipcRenderer.invoke('data:export'),
        importData: () => ipcRenderer.invoke('data:import'),
        onStatus: (callback) => ipcRenderer.on('backup:status', (_event, payload) => callback(payload))
    },
    files: {
        uploadEvidence: (orderId, folio, type) => ipcRenderer.invoke('files:uploadEvidence', orderId, folio, type),
        getEvidence: (orderId) => ipcRenderer.invoke('files:getEvidence', orderId),
        deleteEvidence: (photoId) => ipcRenderer.invoke('files:deleteEvidence', photoId)
    },
    evidenceCapture: {
        start: (orderId) => ipcRenderer.invoke('evidence:startCapture', orderId),
        getInfo: (orderId) => ipcRenderer.invoke('evidence:getInfo', orderId),
        close: (orderId) => ipcRenderer.invoke('evidence:closeCapture', orderId),
        deletePhoto: (photoId) => ipcRenderer.invoke('evidence:deletePhoto', photoId),
        openFolder: (orderId) => ipcRenderer.invoke('evidence:openFolder', orderId)
    },
    pdf: {
        generate: (order) => ipcRenderer.invoke('pdf:generate', order)
    },
    qr: {
        generate: (folio) => ipcRenderer.invoke('qr:generate', folio),
        generateGeneric: (text) => ipcRenderer.invoke('qr:generateGeneric', text)
    },
    whatsapp: {
        open: (order, type) => ipcRenderer.invoke('whatsapp:open', order, type)
    },
    stats: {
        getDashboardStats: () => ipcRenderer.invoke('stats:getDashboardStats')
    },
    system: {
        openExternal: (url) => shell.openExternal(url)
    },
    app: {
        relaunch: () => ipcRenderer.invoke('app:relaunch'),
        setZoom: (factor) => ipcRenderer.invoke('app:setZoom', factor),
        getZoom: () => ipcRenderer.invoke('app:getZoom'),
        setFullscreen: (fullscreen) => ipcRenderer.invoke('app:setFullscreen', fullscreen),
        isFullscreen: () => ipcRenderer.invoke('app:isFullscreen'),
        toggleFullscreen: () => ipcRenderer.invoke('app:toggleFullscreen')
    },
    config: {
        get: () => ipcRenderer.invoke('config:get'),
        save: (newConfig) => ipcRenderer.invoke('config:save', newConfig)
    },
    auth: {
        login: (username, password) => ipcRenderer.invoke('auth:login', { username, password }),
        changeCredentials: (username, password) => ipcRenderer.invoke('auth:changeCredentials', { username, password }),
        getSuperadminUsername: () => ipcRenderer.invoke('auth:getSuperadminUsername')
    }
});
