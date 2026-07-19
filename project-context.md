This file is a merged representation of the entire codebase, combined into a single document by Repomix.
The content has been processed where comments have been removed, empty lines have been removed, content has been compressed (code blocks are separated by ⋮---- delimiter).

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Code comments have been removed from supported file types
- Empty lines have been removed from all files
- Content has been compressed - code blocks are separated by ⋮---- delimiter
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
```
docs/
  architecture_diagram.png
  qr_sync_flow.png
  tech_stack.png
src/
  client-http/
    css/
      console.css
      evidence.css
      evidence.dark.css
      styles.css
      styles.dark.css
      theme.purple-lowspec.css
    js/
      api.js
      app.js
      backups.js
      charts.js
      console.js
      dashboard.js
      evidence.js
      evidenceCapture.js
      formatters.js
      inventory.js
      orders.js
      reports.js
      sales.js
      settings.js
    views/
      dashboard.html
      inventory.html
      order-detail.html
      order-form.html
      overview.html
      product-detail.html
      product-form.html
      reports.html
      sale-detail.html
      sale-form.html
      sales.html
      settings.html
    console.html
    index.html
  main/
    app-server.service.js
    backup.service.js
    config.service.js
    database.js
    evidence-photo.service.js
    evidence-server.service.js
    evidence-session.service.js
    files.service.js
    inventory-server.service.js
    inventory.service.js
    ipc.handlers.js
    logger.service.js
    main.js
    maintenance.service.js
    orders.service.js
    pdf-layout.js
    pdf.service.js
    qr.service.js
    reports.service.js
    sales.service.js
    settings.service.js
    stats.service.js
    tray.service.js
    whatsapp.service.js
  preload/
    preload.client.js
    preload.js
  renderer/
    css/
      evidence.css
      evidence.dark.css
      styles.css
      styles.dark.css
      theme.purple-lowspec.css
    js/
      app.js
      backups.js
      charts.js
      dashboard.js
      evidence.js
      evidenceCapture.js
      formatters.js
      inventory.js
      orders.js
      reports.js
      sales.js
      settings.js
    views/
      dashboard.html
      inventory.html
      order-detail.html
      order-form.html
      overview.html
      product-detail.html
      product-form.html
      reports.html
      sale-detail.html
      sale-form.html
      sales.html
      settings.html
    evidence.html
    index.html
    warehouse.html
.gitignore
flashfix_banner.png
guia_basica.txt
package.json
README.md
```

# Files

## File: src/client-http/css/console.css
````css
* {
⋮----
body, html {
⋮----
.console-container {
⋮----
.console-header {
⋮----
.title {
⋮----
.status #ws-status.connected {
⋮----
.status #ws-status.disconnected {
⋮----
.console-output {
⋮----
.log-entry {
⋮----
.log-time {
⋮----
.log-level {
⋮----
.log-INFO .log-level { color: #4CAF50; }
.log-WARN .log-level { color: #FFC107; }
.log-ERROR .log-level { color: #F44336; }
.log-DEBUG .log-level { color: #2196F3; }
.log-CMD .log-level { color: #9C27B0; }
.log-RES .log-level { color: #00BCD4; }
⋮----
.log-message {
⋮----
.console-input-container {
⋮----
.prompt {
⋮----
.console-input {
````

## File: src/client-http/css/evidence.css
````css
:root {
⋮----
* {
⋮----
html {
⋮----
body {
⋮----
button,
⋮----
.capture-shell {
⋮----
.hero-card,
⋮----
.hero-card {
⋮----
.eyebrow {
⋮----
.hero-card h1 {
⋮----
.hero-copy {
⋮----
.hero-badges {
⋮----
.pill {
⋮----
.pill::before {
⋮----
.pill-muted {
⋮----
.info-grid {
⋮----
.info-card {
⋮----
.info-label {
⋮----
.info-card strong {
⋮----
.status-card {
⋮----
#status-message {
⋮----
.secondary-button,
⋮----
.secondary-button {
⋮----
.secondary-button::before {
⋮----
.secondary-button:hover,
⋮----
.notice-card {
⋮----
.notice-card ul {
⋮----
.notice-card li {
⋮----
.notice-card li + li {
⋮----
.notice-card li::before {
⋮----
.uploads-card {
⋮----
.uploads-header {
⋮----
.uploads-header h2 {
⋮----
.uploads-header p {
⋮----
.required-list {
⋮----
.photo-card {
⋮----
.photo-card-top {
⋮----
.photo-card-top > div {
⋮----
.photo-order {
⋮----
.photo-title {
⋮----
.photo-status {
⋮----
.photo-status::before {
⋮----
.preview-wrap {
⋮----
.preview-wrap img,
⋮----
.preview-wrap img {
⋮----
.preview-placeholder {
⋮----
.photo-actions {
⋮----
.file-button,
⋮----
.file-button {
⋮----
.file-button input {
⋮----
.file-button-text::before {
⋮----
.clear-button {
⋮----
.photo-note {
⋮----
.photo-card.uploaded {
⋮----
.photo-card.uploaded .photo-card-top {
⋮----
.photo-card.uploaded .photo-order,
⋮----
.photo-card.uploaded .preview-wrap {
⋮----
.photo-card.uploaded .preview-placeholder {
⋮----
.photo-card.uploaded .photo-actions {
⋮----
.photo-card.uploaded .file-button,
⋮----
.photo-card.uploading {
⋮----
.photo-card.uploading .photo-status {
⋮----
.photo-card.focus-next {
⋮----
.photo-card.focus-next .photo-status {
⋮----
.photo-card.focus-next .file-button {
⋮----
.photo-card.has-preview .preview-image,
⋮----
.photo-card.has-preview .preview-placeholder,
⋮----
.error-state {
⋮----
.muted {
````

## File: src/client-http/css/evidence.dark.css
````css
:root {
⋮----
html {
⋮----
body {
⋮----
.pill {
⋮----
.pill-muted {
⋮----
.photo-card-top {
⋮----
.preview-wrap {
⋮----
.photo-actions {
⋮----
.photo-card.uploaded {
⋮----
.photo-card.uploaded .photo-card-top {
⋮----
.photo-card.uploaded .photo-order,
⋮----
.photo-card.uploaded .preview-wrap {
⋮----
.photo-card.uploaded .preview-placeholder {
⋮----
.photo-card.uploaded .photo-actions {
⋮----
.photo-card.uploaded .file-button,
⋮----
.photo-card.uploading {
⋮----
.photo-card.uploading .photo-status {
⋮----
.photo-card.focus-next {
⋮----
.photo-card.focus-next .photo-status {
⋮----
.photo-card.focus-next .file-button {
⋮----
.error-state {
````

## File: src/client-http/css/styles.dark.css
````css
:root {
⋮----
html,
⋮----
body {
⋮----
.sidebar,
⋮----
.sidebar {
⋮----
.topbar {
⋮----
.sidebar-header,
⋮----
.sidebar-toggle,
⋮----
.sidebar-toggle:hover,
⋮----
.btn-primary,
⋮----
.btn-primary {
⋮----
.btn-primary:hover {
⋮----
.btn-success {
⋮----
.btn-wa {
⋮----
.btn-pdf,
⋮----
.btn-warning {
⋮----
.btn:disabled {
⋮----
.nav-item::before {
⋮----
.nav-item:hover {
⋮----
.nav-item:hover i {
⋮----
.nav-item.active {
⋮----
.nav-item.active i {
⋮----
.nav-item.active::before {
⋮----
.search-input,
⋮----
.select-input {
⋮----
.status-select {
⋮----
.backup-toggle {
⋮----
.backup-toggle:hover {
⋮----
.select-input option,
⋮----
.search-input::placeholder,
⋮----
.search-input:focus,
⋮----
.select-input:focus {
⋮----
.status-select:hover {
⋮----
.status-select:focus {
⋮----
.badge {
⋮----
.badge.status-recibido,
⋮----
.badge.status-en-revisión,
⋮----
.badge.status-en-reparación {
⋮----
.badge.status-listo-para-entregar,
⋮----
.badge.status-cancelado,
⋮----
.badge.warranty-sin,
⋮----
.sale-register-badge,
⋮----
.badge.badge-info {
.badge.badge-warning {
.badge.badge-error {
.badge.badge-success {
⋮----
.settings-warning {
⋮----
.settings-warning i,
⋮----
.settings-confirm-group code {
⋮----
.settings-status.is-info {
⋮----
.settings-status.is-warning,
⋮----
.settings-status.is-success,
⋮----
.settings-status.is-error,
⋮----
.warranty-status-note.is-idle {
⋮----
.data-table th {
⋮----
.data-table tbody td {
⋮----
.data-table tbody tr:hover td {
⋮----
.data-table .btn-sm.btn-secondary {
⋮----
.sale-totals-primary {
⋮----
.sale-totals-primary div:nth-child(3) {
⋮----
.sale-totals div:nth-child(3) strong,
⋮----
.detail-summary-item,
⋮----
.detail-cost-strip {
⋮----
.detail-cost-item {
⋮----
.detail-cost-item .detail-summary-label {
⋮----
.detail-cost-item strong {
⋮----
.detail-cost-item:nth-child(2) strong {
⋮----
.detail-cost-item:nth-child(3) {
⋮----
.detail-cost-item:nth-child(3) strong {
⋮----
.payment-row {
⋮----
.sale-cart-row span,
⋮----
.sale-summary-card strong,
⋮----
.detail-summary-item:hover,
⋮----
.detail-summary-item.location-highlight:hover {
⋮----
.detail-summary-item.location-highlight {
.location-highlight .detail-summary-label {
.location-highlight i {
.location-highlight strong {
⋮----
.detail-header,
⋮----
.detail-card h3,
⋮----
.form-section::before {
⋮----
.table-container {
⋮----
#view-dashboard .search-bar-container #btn-search {
⋮----
#view-dashboard .search-bar-container #btn-search:hover {
⋮----
.evidence-qr-frame,
⋮----
.evidence-qr-placeholder {
⋮----
.evidence-qr-placeholder-card {
⋮----
.evidence-qr-placeholder-mark {
⋮----
.evidence-qr-placeholder p,
⋮----
.evidence-missing-list li {
⋮----
.evidence-missing-list li.is-uploaded {
⋮----
.evidence-missing-list li.is-missing {
⋮----
.evidence-label {
⋮----
.evidence-item {
⋮----
.evidence-item img {
⋮----
.evidence-delete {
⋮----
.evidence-viewer-backdrop,
⋮----
.evidence-viewer-dialog,
⋮----
.evidence-viewer-counter {
⋮----
.dev-debug-card {
⋮----
.dev-debug-grid > div {
⋮----
.photo-card {
⋮----
.photo-card-top {
⋮----
.photo-actions {
⋮----
.photo-card.uploaded {
⋮----
.photo-card.uploaded .photo-card-top {
⋮----
.photo-card.uploaded .photo-order,
⋮----
.photo-card.uploaded .preview-wrap {
⋮----
.photo-card.uploaded .photo-actions {
⋮----
.photo-card.uploaded .file-button,
⋮----
.photo-card.uploading {
⋮----
.photo-card.uploading .photo-status {
⋮----
.photo-card.focus-next {
⋮----
.photo-card.focus-next .photo-status {
⋮----
.photo-card.focus-next .file-button {
⋮----
.photo-note,
⋮----
.kpi-card {
⋮----
#kpi-caja { background-image: radial-gradient(circle at 100% 0%, rgba(59, 130, 246, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
#kpi-saldo { background-image: radial-gradient(circle at 100% 0%, rgba(251, 191, 36, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
#kpi-trabajos { background-image: radial-gradient(circle at 100% 0%, rgba(96, 165, 250, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
#kpi-garantias { background-image: radial-gradient(circle at 100% 0%, rgba(52, 211, 153, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
⋮----
.kpi-card:hover {
⋮----
#kpi-caja:hover { box-shadow: 0 12px 36px rgba(37, 99, 235, 0.22); }
#kpi-saldo:hover { box-shadow: 0 12px 36px rgba(251, 191, 36, 0.22); }
#kpi-trabajos:hover { box-shadow: 0 12px 36px rgba(96, 165, 250, 0.22); }
#kpi-garantias:hover { box-shadow: 0 12px 36px rgba(52, 211, 153, 0.22); }
⋮----
#kpi-caja .kpi-icon {
⋮----
#kpi-saldo .kpi-icon {
⋮----
#kpi-trabajos .kpi-icon {
⋮----
#kpi-garantias .kpi-icon {
⋮----
.btn-chart-toggle.active, .btn-chart-type.active, .btn-payment-view.active {
⋮----
.top-item {
⋮----
.top-item:hover {
⋮----
.top-rank.rank-4,
⋮----
.chart-grid-line {
⋮----
.chart-tooltip-frame {
⋮----
.chart-tooltip-title {
⋮----
.autocomplete-suggestions {
⋮----
.autocomplete-suggestion-item {
⋮----
.autocomplete-suggestion-item:hover {
⋮----
.suggestion-name,
⋮----
.suggestion-code {
⋮----
.suggestion-stock.stock-ok {
⋮----
.suggestion-stock.stock-low {
⋮----
.suggestion-stock.stock-out {
⋮----
.btn-link-code {
⋮----
.btn-link-code:hover {
⋮----
.qr-scanner-card {
⋮----
.qr-scanner-card:hover {
````

## File: src/client-http/js/backups.js
````javascript
renderBackupStatus(message, variant = 'default')
⋮----
getBackupModeLabel(mode)
⋮----
async loadBackupSettings()
⋮----
renderBackupSettings()
⋮----
async saveBackupPreferences()
⋮----
async chooseBackupFolder()
⋮----
async resetBackupFolder()
⋮----
async createBackupNow()
⋮----
async exportData()
⋮----
async importData()
⋮----
renderPortabilityStatus(message, variant = 'default')
⋮----
handleBackupTableClick(event)
⋮----
showBackupRestoreModal(backupId, backupName)
⋮----
hideBackupRestoreModal()
⋮----
async confirmRestoreBackup()
⋮----
async deleteBackup(backupId, backupName)
````

## File: src/client-http/js/charts.js
````javascript
renderDashboardChart(days = 15)
⋮----
showChartTooltip(idx, p)
⋮----
moveChartTooltip(idx)
⋮----
hideChartTooltip()
⋮----
highlightPieSegment(method, highlight)
````

## File: src/client-http/js/console.js
````javascript
function formatTime(isoString)
⋮----
function scrollToBottom()
⋮----
function appendLog(entry)
⋮----
// Safely insert text
⋮----
function clearOutput()
⋮----
// ─── WebSocket Connection ───────────────────────────────────────────────────
⋮----
function connectWs()
⋮----
async function sendCommand(cmd)
⋮----
// Focus input whenever clicking on console
````

## File: src/client-http/js/evidence.js
````javascript
const onThemeChange = ()
⋮----
function getQueryParam(name)
⋮----
function normalizeThemeMode(value)
⋮----
function getEffectiveTheme(mode)
⋮----
function applyTheme(mode)
⋮----
function setStatus(message, variant = 'default')
⋮----
function formatExpiry(dateIso)
⋮----
function releasePreviewUrl(card)
⋮----
function setSessionPill(session)
⋮----
function renderOrder(meta)
⋮----
function updateCardState(card, uploaded, remotePhoto = null)
⋮----
function setCardBusy(card, busy)
⋮----
function clearPreview(card)
⋮----
async function deleteUploadedPhoto(card)
⋮----
function setPreview(card, file)
⋮----
function getNextPendingCard(photoType)
⋮----
function focusNextPendingCard(photoType)
⋮----
async function uploadCard(card)
⋮----
function buildCards(requiredPhotos, uploadedTypes)
⋮----
function renderGallery(photos)
⋮----
function renderMeta(meta)
⋮----
async function loadMeta(isRefresh = false)
⋮----
function setup()
````

## File: src/client-http/js/evidenceCapture.js
````javascript
clearEvidencePolling()
⋮----
startEvidencePolling()
⋮----
getEvidenceStatusClass(status)
⋮----
getEvidencePhotoLabel(photo)
⋮----
setEvidenceBadge(el, status)
⋮----
setQrPlaceholder(message, visible)
⋮----
isEvidenceViewerOpen()
⋮----
openEvidenceViewer(index)
⋮----
closeEvidenceViewer()
⋮----
showPreviousEvidencePhoto()
⋮----
showNextEvidencePhoto()
⋮----
renderEvidenceViewer()
⋮----
async startEvidenceCapture()
⋮----
async closeEvidenceCapture()
⋮----
async openEvidenceFolder()
⋮----
async deleteEvidencePhoto(photoId)
⋮----
async refreshEvidenceInfo(keepQr = true)
⋮----
async copyCurrentCaptureUrl()
⋮----
async openCurrentCaptureUrl()
⋮----
renderEvidenceInfo(info)
⋮----
renderEvidenceFallback(message = 'Sin sesión activa')
⋮----
renderDevPanel(info)
````

## File: src/client-http/js/inventory.js
````javascript
initInventory()
⋮----
const closeWebQrModal = () =>
⋮----
scheduleInventorySearch(delay = 250)
⋮----
async loadInventory()
⋮----
async saveProduct(event)
⋮----
async loadProductDetail(id)
⋮----
async loadProductMovements(productId)
⋮----
async applyStockAdjustment()
⋮----
editProduct(product)
⋮----
// Asegurar que el campo de Código/SKU esté habilitado para edición
⋮----
newProduct()
⋮----
// Asegurar que el campo de Código/SKU esté habilitado
⋮----
async deleteCurrentProduct()
⋮----
printProductQr()
⋮----
setupSalesAutocomplete()
⋮----
async addProductToSale(productId)
⋮----
async updateInventoryServerStatus()
⋮----
// Actualizar sección del catálogo general
⋮----
resetServerQrSegment()
⋮----
async showProductWebQr(productCode, event)
````

## File: src/client-http/js/reports.js
````javascript
initReports()
⋮----
setQuickDateRange(rangeType)
⋮----
async loadReport()
⋮----
renderReport(data)
⋮----
// 1. KPI Caja
⋮----
// Renderizar tabla abonos
⋮----
async exportReportPdf()
````

## File: src/client-http/js/sales.js
````javascript
getSaleSubtotal()
⋮----
getSaleDiscount()
⋮----
getSaleTotal()
⋮----
resetSaleForm()
⋮----
updateSalePaymentFields()
⋮----
addSaleCartItem()
⋮----
removeSaleCartItem(index)
⋮----
renderSaleCart()
⋮----
async loadSales()
⋮----
async completeSale()
⋮----
async loadSaleDetail(id)
⋮----
renderSaleDetail()
⋮----
async generateSaleTicket()
⋮----
async openSaleWhatsApp()
⋮----
async cancelCurrentSale()
⋮----
isSaleCancelModalOpen()
⋮----
showSaleCancelPanel()
⋮----
hideSaleCancelPanel()
⋮----
async confirmCancelCurrentSale()
⋮----
scheduleSalesSearch(delay = 250)
⋮----
showSaleNoteEditBox()
⋮----
hideSaleNoteEditBox()
⋮----
async saveSaleNoteUpdate()
````

## File: src/client-http/views/dashboard.html
````html
<div id="view-dashboard" class="view">
    <div class="search-bar-container">
        <input type="text" id="search-input" placeholder="Buscar por Folio, Nombre, Teléfono o IMEI..."
            class="search-input">
        <select id="lifecycle-filter" class="select-input">
            <option value="active">Activas</option>
            <option value="archived">Archivadas</option>
            <option value="trash">Papelera</option>
            <option value="all">Todas</option>
        </select>
        <select id="status-filter" class="select-input">
            <option value="">Todos los Estados</option>
            <option value="Recibido">Recibido</option>
            <option value="En revisión">En revisión</option>
            <option value="En reparación">En reparación</option>
            <option value="Listo para entregar">Listo para entregar</option>
            <option value="Entregado">Entregado</option>
            <option value="En garantía">En garantía</option>
            <option value="Cancelado">Cancelado</option>
        </select>
        <select id="sort-order-filter" class="select-input">
            <option value="DESC">Más recientes primero</option>
            <option value="ASC">Más antiguos primero</option>
        </select>
        <button id="btn-search" class="btn btn-primary"><i class="fa-solid fa-search"></i>
            Buscar</button>
    </div>
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Folio</th>
                    <th>Cliente</th>
                    <th>Equipo</th>
                    <th>Estado</th>
                    <th>Garantía</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody id="orders-tbody">
            </tbody>
        </table>
    </div>
</div>
````

## File: src/client-http/views/inventory.html
````html
<div id="view-inventory" class="view">
    <div class="tabs-sublevel" style="margin-bottom: 20px;">
        <button class="tab-sub-btn active" id="tab-btn-catalog"><i
                class="fa-solid fa-boxes-stacked"></i> Catálogo</button>
        <button class="tab-sub-btn" id="tab-btn-mobile-server"><i class="fa-solid fa-server"></i>
            Servidor</button>
    </div>
    <div id="inventory-catalog-section">
        <div class="sales-toolbar">
            <div class="search-bar-container sales-searchbar">
                <div class="sales-search-field">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="inventory-search-input"
                        placeholder="Buscar por código, nombre, descripción o ubicación..."
                        class="search-input">
                </div>
                <select id="inventory-category-filter" class="select-input">
                    <option value="">Todas las categorías</option>
                    <option value="Refacciones">Refacciones</option>
                    <option value="Accesorios">Accesorios</option>
                    <option value="Herramientas">Herramientas</option>
                    <option value="Servicios">Servicios</option>
                    <option value="Otros">Otros</option>
                </select>
                <select id="inventory-stock-filter" class="select-input">
                    <option value="">Todos los niveles</option>
                    <option value="low">Stock Bajo</option>
                    <option value="out">Sin Existencias (Agotados)</option>
                    <option value="alert">Alertas (Bajo o Agotado)</option>
                </select>
                <button id="btn-inventory-search" class="btn btn-secondary"><i
                        class="fa-solid fa-search"></i>
                    Buscar</button>
            </div>
            <button id="btn-new-product" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Nuevo
                producto</button>
        </div>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Categoría</th>
                        <th>Ubicación</th>
                        <th>Existencia</th>
                        <th>Costo</th>
                        <th>P. Venta</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="inventory-tbody"></tbody>
            </table>
        </div>
    </div>
    <div id="inventory-server-section" style="display: none;">
        <div class="detail-grid"
            style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            <div class="detail-card" id="card-inventory-server-status">
                <h3>Servidor de Inventario Móvil</h3>
                <p class="date-meta" style="margin-bottom: 12px;">Activa una web local temporal para
                    buscar piezas e identificar gavetas escaneando sus códigos QR desde tu celular.</p>
                <div style="display: flex; flex-direction: column; gap: 16px; margin: 15px 0;">
                    <div class="payment-form" style="display: flex; flex-direction: column; gap: 12px;">
                        <div
                            style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                            <span class="detail-summary-label">Estado del Servidor</span>
                            <strong id="inventory-server-status-text"
                                class="badge status-cancelado">Inactivo</strong>
                        </div>
                        <div id="inventory-server-url-block"
                            style="display: none; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                            <span class="detail-summary-label">Enlace Móvil</span>
                            <strong style="color: var(--primary-light); font-size: 0.95rem;"
                                id="inventory-server-url">http://--:--</strong>
                        </div>
                    </div>
                    <div id="inventory-server-qr-wrapper"
                        style="display: none; flex-direction: column; align-items: center; gap: 8px;">
                        <span class="detail-summary-label">Escanea con tu celular para abrir</span>
                        <div
                            style="background: white; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); width: 170px; height: 170px; display: flex; align-items: center; justify-content: center;">
                            <img id="inventory-server-qr-image"
                                style="max-width: 100%; max-height: 100%;" alt="QR del Servidor">
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button type="button" class="btn btn-success btn-block"
                            id="btn-start-inventory-server" style="flex: 1;"><i
                                class="fa-solid fa-play"></i> Iniciar Servidor</button>
                        <button type="button" class="btn btn-danger btn-block"
                            id="btn-stop-inventory-server" style="flex: 1; display: none;"><i
                                class="fa-solid fa-stop"></i> Detener Servidor</button>
                    </div>
                    <div id="inventory-server-warning" class="dev-warning"
                        style="display: none; margin-top: 5px;"></div>
                </div>
            </div>
        </div>
    </div>
</div>
````

## File: src/client-http/views/order-detail.html
````html
<div id="view-order-detail" class="view">
    <div class="detail-header">
        <div>
            <h2 id="d-folio">Folio: ---</h2>
            <span id="d-status-badge" class="badge">---</span>
        </div>
        <div class="detail-actions">
            <button class="btn btn-icon btn-pdf" id="btn-d-pdf" title="Generar PDF"><i
                    class="fa-solid fa-file-pdf"></i></button>
            <button class="btn btn-wa detail-action-pill" id="btn-d-wa-received"
                title="WA: Registrado"><i class="fa-brands fa-whatsapp"></i> Ingreso</button>
            <button class="btn btn-wa detail-action-pill" id="btn-d-wa-ready" title="WA: Listo"><i
                    class="fa-brands fa-whatsapp"></i> Listo</button>
            <button class="btn btn-primary" id="btn-d-edit"><i class="fa-solid fa-pen"></i>
                Editar</button>
        </div>
    </div>
    <div class="detail-grid">
        <div class="detail-column detail-column-left">
            <div class="detail-card info-card">
                <h3>Resumen</h3>
                <div class="detail-summary-grid">
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Cliente</span>
                        <strong id="d-customer"></strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Teléfono</span>
                        <strong id="d-phone"></strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Equipo</span>
                        <strong id="d-device"></strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Falla</span>
                        <strong id="d-issue"></strong>
                    </div>
                </div>
                <div class="detail-summary-meta">
                    <span class="detail-summary-label">Creación</span>
                    <strong id="d-created-at"></strong>
                </div>
                <div class="detail-cost-strip">
                    <div class="detail-cost-item">
                        <span class="detail-summary-label">Costo Total</span>
                        <strong>$<span id="d-total"></span></strong>
                    </div>
                    <div class="detail-cost-item">
                        <span class="detail-summary-label">Anticipo</span>
                        <strong>$<span id="d-advance">--</span></strong>
                    </div>
                    <div class="detail-cost-item">
                        <span class="detail-summary-label">Saldo</span>
                        <strong>$<span id="d-balance"></span></strong>
                    </div>
                </div>
            </div>
            <div class="detail-card payments-card">
                <div class="payments-header">
                    <div>
                        <h3>Pagos</h3>
                        <p id="payment-status-note">Saldo pendiente: $0</p>
                    </div>
                    <button class="btn btn-success" id="btn-pay-off" type="button">
                        <i class="fa-solid fa-circle-check"></i> Liquidar
                    </button>
                </div>
                <div class="payment-form">
                    <div class="form-group">
                        <label>Monto del abono</label>
                        <input type="number" step="0.01" min="0.01" id="payment-amount"
                            class="date-input" placeholder="0.00">
                    </div>
                    <div class="form-group">
                        <label>Nota</label>
                        <input type="text" id="payment-note" class="date-input" placeholder="Opcional">
                    </div>
                    <button class="btn btn-primary" id="btn-add-payment" type="button">
                        <i class="fa-solid fa-plus"></i> Agregar abono
                    </button>
                </div>
                <div class="payments-list" id="payments-list"></div>
            </div>
            <div class="detail-card status-card">
                <h3>Estado</h3>
                <div class="status-updater">
                    <label>Cambiar Estado:</label>
                    <div class="status-control-row">
                        <select id="d-status-select" class="select-input status-select">
                            <option value="Recibido">Recibido</option>
                            <option value="En revisión">En revisión</option>
                            <option value="En reparación">En reparación</option>
                            <option value="Listo para entregar">Listo para entregar</option>
                            <option value="Entregado">Entregado</option>
                            <option value="En garantía">En garantía</option>
                            <option value="Cancelado">Cancelado</option>
                        </select>
                        <button class="btn btn-sm btn-success"
                            id="btn-d-update-status">Actualizar</button>
                    </div>
                </div>
                <hr class="detail-separator">
                <button class="btn btn-block btn-primary detail-deliver-button" id="btn-d-deliver"
                    type="button">
                    <i class="fa-solid fa-check-double"></i> Marcar como Entregado
                </button>
            </div>
            <div class="detail-card date-editor-card">
                <h4>Fechas</h4>
                <div class="date-editor-grid">
                    <div class="form-group">
                        <label>Fecha de entrega</label>
                        <input type="datetime-local" id="d-delivered-at" class="date-input">
                    </div>
                    <div class="form-group">
                        <label>Fin de garantía</label>
                        <input type="datetime-local" id="d-warranty-until" class="date-input">
                    </div>
                </div>
                <p class="date-meta"><strong>Garantía activada:</strong> <span
                        id="d-warranty-activated-at">--</span></p>
                <p class="warranty-status-note" id="warranty-status-note">--</p>
                <div class="warranty-refresh-banner" id="warranty-refresh-banner" hidden>
                    <strong>Garantía pendiente de actualización</strong>
                    <p>La orden volvió a estado Entregado. Actualiza la garantía para recalcular los
                        días de cobertura.</p>
                    <button class="btn btn-warning btn-block" id="btn-refresh-warranty" type="button">
                        <i class="fa-solid fa-shield-halved"></i> Actualizar garantía
                    </button>
                </div>
                <button class="btn btn-secondary btn-block" id="btn-d-save-dates" type="button">
                    <i class="fa-solid fa-floppy-disk"></i> Guardar fechas
                </button>
            </div>
            <div class="detail-card order-lifecycle-card">
                <h4>Archivo y papelera</h4>
                <p class="order-lifecycle-help">Archivar la oculta del dashboard. Mandarla a la papelera
                    la elimina automáticamente después de 30 días.</p>
                <div class="order-lifecycle-actions">
                    <button class="btn btn-secondary" id="btn-archive-order" type="button"><i
                            class="fa-solid fa-box-archive"></i> Archivar</button>
                    <button class="btn btn-danger" id="btn-trash-order" type="button"><i
                            class="fa-solid fa-trash"></i> Papelera 30 días</button>
                    <button class="btn btn-secondary" id="btn-restore-order" type="button"><i
                            class="fa-solid fa-rotate-left"></i> Restaurar</button>
                </div>
            </div>
        </div>
        <div class="detail-column detail-column-right">
            <div class="detail-card internal-note-card">
                <h3>Notas internas del técnico</h3>
                <p class="detail-note-text" id="d-internal-notes">--</p>
                <p class="detail-note-help">Solo visible para el técnico. No se imprime en el PDF ni se
                    envía por WhatsApp.</p>
            </div>
            <div class="detail-card evidence-card electron-only">
                <div class="evidence-header">
                    <div>
                        <h3>Evidencia fotográfica</h3>
                        <p class="evidence-help">Escanea este QR desde el celular del técnico para subir
                            fotos directamente a la orden.</p>
                    </div>
                    <span id="evidence-session-status" class="badge">Sin captura</span>
                </div>
                <div class="evidence-toolbar">
                    <button class="btn btn-primary" id="btn-start-capture"><i
                            class="fa-solid fa-qrcode"></i> Capturar evidencia con celular</button>
                    <button class="btn btn-secondary" id="btn-close-capture"><i
                            class="fa-solid fa-lock"></i> Cerrar captura</button>
                    <button class="btn btn-secondary" id="btn-open-evidence-folder"><i
                            class="fa-solid fa-folder-open"></i> Abrir carpeta</button>
                    <button class="btn btn-secondary" id="btn-refresh-evidence"><i
                            class="fa-solid fa-rotate"></i> Actualizar</button>
                </div>
                <div class="evidence-layout">
                    <div class="evidence-qr-panel">
                        <div class="evidence-qr-frame">
                            <img id="evidence-qr-image" alt="QR de captura de evidencia">
                            <div class="evidence-qr-placeholder" id="evidence-qr-placeholder">
                                <div class="evidence-qr-placeholder-card">
                                    <div class="evidence-qr-placeholder-mark">□□</div>
                                    <p>Toca el botón de capturar evidencia para mostrar un QR.</p>
                                </div>
                            </div>
                        </div>
                        <div class="evidence-meta-lines">
                            <p><strong>URL:</strong> <span id="evidence-capture-url">Sin sesión
                                    activa</span></p>
                            <p><strong>Estado:</strong> <span id="evidence-session-detail-status">Sin
                                    captura</span></p>
                            <p class="evidence-warning" id="evidence-network-warning"></p>
                        </div>
                    </div>
                    <div class="evidence-missing-panel">
                        <h4>Fotos faltantes</h4>
                        <ul id="evidence-missing-list" class="evidence-missing-list"></ul>
                    </div>
                </div>
                <div class="evidence-gallery" id="evidence-gallery"></div>
            </div>
        </div>
        <div class="detail-card dev-debug-card electron-only" id="dev-debug-card" hidden>
            <div class="dev-debug-header">
                <div>
                    <h3>Debug de desarrollo</h3>
                    <p>Panel interno para probar la captura sin salir a producción.</p>
                </div>
                <span class="badge badge-debug" id="dev-debug-status">DEV</span>
            </div>
            <div class="dev-debug-grid">
                <div>
                    <span class="dev-label">Servidor</span>
                    <strong id="dev-server-url">--</strong>
                </div>
                <div>
                    <span class="dev-label">IP local</span>
                    <strong id="dev-local-ip">--</strong>
                </div>
                <div>
                    <span class="dev-label">Puerto</span>
                    <strong id="dev-port">--</strong>
                </div>
                <div>
                    <span class="dev-label">Sesión</span>
                    <strong id="dev-session-state">--</strong>
                </div>
                <div class="dev-debug-full">
                    <span class="dev-label">URL de captura</span>
                    <code id="dev-capture-url">--</code>
                </div>
                <div class="dev-debug-full">
                    <span class="dev-label">Advertencia de red</span>
                    <p id="dev-network-warning" class="dev-warning">--</p>
                </div>
            </div>
            <div class="dev-debug-actions">
                <button type="button" class="btn btn-secondary" id="btn-dev-copy-url"><i
                        class="fa-solid fa-copy"></i> Copiar URL</button>
                <button type="button" class="btn btn-secondary" id="btn-dev-open-url"><i
                        class="fa-solid fa-up-right-from-square"></i> Abrir URL</button>
                <button type="button" class="btn btn-primary" id="btn-dev-regenerate"><i
                        class="fa-solid fa-qrcode"></i> Regenerar QR</button>
                <button type="button" class="btn btn-secondary" id="btn-dev-close-session"><i
                        class="fa-solid fa-lock"></i> Cerrar sesión</button>
            </div>
        </div>
    </div>
</div>
````

## File: src/client-http/views/order-form.html
````html
<div id="view-order-form" class="view">
    <form id="order-form" class="modern-form">
        <input type="hidden" id="form-order-id">
        <div class="form-grid">
            <div class="form-section">
                <h3><i class="fa-solid fa-user"></i> Datos del Cliente</h3>
                <div class="form-group">
                    <label>Nombre Completo</label>
                    <input type="text" id="f-customer_name" required>
                </div>
                <div class="form-group">
                    <label>Teléfono (WhatsApp)</label>
                    <input type="text" id="f-customer_phone">
                </div>
            </div>
            <div class="form-section">
                <h3><i class="fa-solid fa-mobile-screen"></i> Datos del Equipo</h3>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Marca</label>
                        <input type="text" id="f-device_brand" required>
                    </div>
                    <div class="form-group half">
                        <label>Modelo</label>
                        <input type="text" id="f-device_model" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Tipo</label>
                        <select id="f-device_type">
                            <option value="Celular">Celular</option>
                            <option value="Tablet">Tablet</option>
                            <option value="Laptop">Laptop</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>
                    <div class="form-group half">
                        <label>IMEI / Serie</label>
                        <input type="text" id="f-imei_serial">
                    </div>
                </div>
            </div>
            <div class="form-section full-width">
                <h3><i class="fa-solid fa-stethoscope"></i> Falla y Diagnóstico</h3>
                <div class="form-group">
                    <label>Falla Reportada por el Cliente</label>
                    <textarea id="f-reported_issue" rows="2" required></textarea>
                </div>
                <div class="form-group">
                    <label>Diagnóstico Técnico / Trabajo a Realizar</label>
                    <textarea id="f-diagnosis" rows="2"></textarea>
                </div>
                <div class="form-group">
                    <label>Notas del técnico</label>
                    <textarea id="f-internal_notes" rows="3"
                        placeholder="Observaciones internas, acuerdos o seguimiento técnico"></textarea>
                    <small class="detail-note-help">Solo visible para el técnico. No se incluye en PDF
                        ni en mensajes al cliente.</small>
                </div>
            </div>
            <div class="form-section">
                <h3><i class="fa-solid fa-money-bill-wave"></i> Costos</h3>
                <div class="form-row">
                    <div class="form-group third">
                        <label>Costo Total ($)</label>
                        <input type="number" step="1" id="f-total_cost" value="0">
                    </div>
                    <div class="form-group third">
                        <label>Anticipo ($)</label>
                        <input type="number" step="1" id="f-advance_payment" value="0">
                    </div>
                    <div class="form-group third">
                        <label>Días de Garantía</label>
                        <input type="number" id="f-warranty_days" value="30">
                    </div>
                </div>
            </div>
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-secondary"
                onclick="app.showView('dashboard')">Cancelar</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-save"></i> Guardar
                Orden</button>
        </div>
    </form>
</div>
````

## File: src/client-http/views/product-detail.html
````html
<div id="view-product-detail" class="view">
    <div class="detail-header">
        <div>
            <h2 id="d-product-code">P-0000</h2>
            <span id="d-product-stock-badge" class="badge">---</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-secondary" id="btn-back-inventory"><i
                    class="fa-solid fa-arrow-left"></i> Volver</button>
            <button type="button" class="btn btn-success" id="btn-detail-add-sale"><i
                    class="fa-solid fa-cart-plus"></i> Vender</button>
            <button type="button" class="btn btn-primary" id="btn-edit-product"><i
                    class="fa-solid fa-pen"></i> Editar</button>
            <button type="button" class="btn btn-danger" id="btn-delete-product"><i
                    class="fa-solid fa-trash"></i> Eliminar</button>
        </div>
    </div>
    <div class="detail-grid">
        <div class="detail-column detail-column-left">
            <div class="detail-card info-card">
                <h3>Información General</h3>
                <div class="detail-summary-grid">
                    <div class="detail-summary-item location-highlight">
                        <span class="detail-summary-label"><i class="fa-solid fa-tag"></i> Nombre</span>
                        <strong id="d-product-name">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label"><i class="fa-solid fa-layer-group"></i>
                            Categoría</span>
                        <strong id="d-product-category">--</strong>
                    </div>
                    <div class="detail-summary-item location-highlight">
                        <span class="detail-summary-label"><i class="fa-solid fa-map-pin"></i>
                            Ubicación</span>
                        <strong id="d-product-location">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label"><i class="fa-solid fa-align-left"></i>
                            Descripción</span>
                        <strong id="d-product-description">--</strong>
                    </div>
                </div>
                <div class="detail-summary-meta">
                    <span class="detail-summary-label"><i class="fa-solid fa-clock"></i> Creado
                        el</span>
                    <strong id="d-product-created-at">--</strong>
                </div>
            </div>
            <div class="detail-card">
                <div class="tabs-sublevel" style="margin-bottom: 15px;">
                    <button type="button" class="tab-sub-btn active" id="tab-detail-qr"><i
                            class="fa-solid fa-qrcode"></i> Código QR</button>
                    <button type="button" class="tab-sub-btn" id="tab-detail-server"><i
                            class="fa-solid fa-server"></i> Servidor Móvil</button>
                </div>
                <div id="detail-qr-tab-content">
                    <h3>Código QR para Gaveta</h3>
                    <p class="date-meta" style="margin-bottom: 12px;">Imprime o guarda este código para
                        identificar la gaveta o producto físico.</p>
                    <div style="display: flex; align-items: center; gap: 20px;">
                        <div id="product-qr-container"
                            style="background: white; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); width: 170px; height: 170px; display: flex; align-items: center; justify-content: center;">
                            <img id="product-qr-image"
                                style="max-width: 100%; max-height: 100%; display: none;"
                                alt="QR del producto">
                            <div id="product-qr-placeholder"
                                style="color: var(--text-muted); font-size: var(--font-size-xs);">
                                Generando QR...</div>
                        </div>
                        <div>
                            <button type="button" class="btn btn-secondary" id="btn-print-product-qr"><i
                                    class="fa-solid fa-print"></i> Imprimir QR</button>
                        </div>
                    </div>
                </div>
                <div id="detail-server-tab-content" style="display: none;">
                    <h3>Servidor de Almacén Móvil</h3>
                    <p class="date-meta" style="margin-bottom: 12px;">Activa una web local para buscar
                        piezas e identificar gavetas escaneando sus códigos QR desde tu celular.</p>
                    <div style="display: flex; flex-direction: column; gap: 16px; margin: 15px 0;">
                        <div class="payment-form"
                            style="display: flex; flex-direction: column; gap: 12px;">
                            <div
                                style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                                <span class="detail-summary-label">Estado del Servidor</span>
                                <strong id="detail-server-status-text"
                                    class="badge status-cancelado">Inactivo</strong>
                            </div>
                            <div id="detail-server-url-block"
                                style="display: none; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                                <span class="detail-summary-label">Enlace Móvil</span>
                                <strong style="color: var(--primary-light); font-size: 0.95rem;"
                                    id="detail-server-url">http://--:--</strong>
                            </div>
                        </div>
                        <div id="detail-server-qr-wrapper"
                            style="display: none; flex-direction: column; align-items: center; gap: 12px; margin-top: 10px; width: 100%;">
                            <span class="detail-summary-label"
                                style="text-align: center; font-weight: 600; margin-bottom: 4px;">Escanea
                                con tu celular para abrir en el móvil</span>
                            <div class="segmented-control" id="detail-server-segmented-control"
                                style="display: flex; background: rgba(0, 0, 0, 0.15); padding: 4px; border-radius: 8px; border: 1px solid var(--border-color); width: 100%; margin-bottom: 8px;">
                                <button type="button" class="segment-btn active" id="btn-segment-main"
                                    style="flex: 1; border: none; padding: 8px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; background: var(--primary-color); color: white; outline: none; font-family: inherit;">Página
                                    Principal</button>
                                <button type="button" class="segment-btn" id="btn-segment-product"
                                    style="flex: 1; border: none; padding: 8px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; background: transparent; color: var(--text-muted); outline: none; font-family: inherit;">Este
                                    Producto</button>
                            </div>
                            <div
                                style="display: flex; justify-content: center; width: 100%; min-height: 150px; align-items: center;">
                                <div id="detail-server-main-qr-container"
                                    style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
                                    <div
                                        style="background: white; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm);">
                                        <img id="detail-server-qr-image"
                                            style="max-width: 100%; max-height: 100%;"
                                            alt="QR del Servidor Principal">
                                    </div>
                                </div>
                                <div id="detail-server-product-qr-container"
                                    style="display: none; flex-direction: column; align-items: center; gap: 8px;">
                                    <div
                                        style="background: white; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm);">
                                        <img id="detail-server-product-qr-image"
                                            style="max-width: 100%; max-height: 100%;"
                                            alt="QR de este producto">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button type="button" class="btn btn-success btn-block"
                                id="btn-detail-start-server" style="flex: 1;"><i
                                    class="fa-solid fa-play"></i> Iniciar Servidor</button>
                            <button type="button" class="btn btn-danger btn-block"
                                id="btn-detail-stop-server" style="flex: 1; display: none;"><i
                                    class="fa-solid fa-stop"></i> Detener Servidor</button>
                        </div>
                        <div id="detail-server-warning" class="dev-warning"
                            style="display: none; margin-top: 5px;"></div>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail-column detail-column-right">
            <div class="detail-card">
                <h3>Existencias y Precios</h3>
                <div class="sale-totals" style="margin-bottom: 0;">
                    <div><span>Existencia Actual</span><strong
                            style="font-size: 1.5rem; color: var(--primary-color);"
                            id="d-product-stock">0</strong></div>
                    <div><span>Stock Mínimo</span><strong id="d-product-min-stock">0</strong></div>
                    <div><span>Precio Costo</span><strong>$<span
                                id="d-product-cost-price">0.00</span></strong></div>
                    <div><span>Precio Venta</span><strong>$<span
                                id="d-product-sale-price">0.00</span></strong></div>
                    <div><span>Valor en Inventario</span><strong>$<span
                                id="d-product-inventory-value">0.00</span></strong></div>
                    <div><span>Margen</span><strong><span
                                id="d-product-profit-margin">0</span>%</strong></div>
                </div>
            </div>
            <div class="detail-card status-card">
                <div class="tabs-sublevel" style="margin-bottom: 12px; gap: 8px;">
                    <button type="button" class="tab-sub-btn active" id="tab-adj-direct"
                        style="padding: 6px 12px; font-size: 0.8rem; flex: 1;"><i
                            class="fa-solid fa-calculator"></i> Ajuste Directo</button>
                    <button type="button" class="tab-sub-btn" id="tab-adj-audit"
                        style="padding: 6px 12px; font-size: 0.8rem; flex: 1;"><i
                            class="fa-solid fa-clipboard-check"></i> Comparar con Físico</button>
                </div>
                <div id="adj-direct-content">
                    <h3>Ajustar existencias manualmente</h3>
                    <div class="payment-form"
                        style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px;">
                        <div class="form-row">
                            <div class="form-group half">
                                <label>Cantidad</label>
                                <input type="number" step="1" id="adj-product-qty" class="date-input"
                                    placeholder="0" min="1">
                            </div>
                            <div class="form-group half">
                                <label>Tipo de Ajuste</label>
                                <select id="adj-product-type" class="select-input"
                                    style="min-height: 46px; background-position: right 14px center;">
                                    <option value="Entrada">Entrada (Sumar)</option>
                                    <option value="Salida">Salida (Restar)</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Concepto / Motivo</label>
                            <input type="text" id="adj-product-concept" class="date-input"
                                placeholder="Ej. Compra de mercancía, merma, etc.">
                        </div>
                        <button type="button" class="btn btn-success btn-block"
                            id="btn-save-stock-adjustment"><i class="fa-solid fa-circle-check"></i>
                            Aplicar Ajuste</button>
                    </div>
                </div>
                <div id="adj-audit-content" style="display: none;">
                    <h3>Comparar con Stock Físico</h3>
                    <p class="date-meta" style="margin-bottom: 12px;">Compara la cantidad digital con la
                        encontrada físicamente en la gaveta.</p>
                    <div class="payment-form"
                        style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px;">
                        <div class="sale-totals"
                            style="margin-bottom: 0; background: rgba(0,0,0,0.05); padding: 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                            <span class="detail-summary-label" style="font-weight: 600;">Existencia en
                                Sistema (Digital)</span>
                            <strong id="audit-digital-qty"
                                style="color: var(--primary-color); font-size: 1.25rem;">0</strong>
                        </div>
                        <div class="form-row">
                            <div class="form-group half">
                                <label>Cantidad en Físico</label>
                                <input type="number" step="1" id="audit-physical-qty" class="date-input"
                                    placeholder="Ej. 5" min="0">
                            </div>
                            <div class="form-group half">
                                <label>Diferencia Resultante</label>
                                <input type="text" id="audit-diff-qty" class="date-input"
                                    style="background: rgba(0,0,0,0.02); font-weight: 700; color: var(--text-muted);"
                                    readonly placeholder="--">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Concepto / Comentario</label>
                            <input type="text" id="audit-product-concept" class="date-input"
                                value="Ajuste por auditoría física de stock"
                                placeholder="Motivo del descuadre">
                        </div>
                        <button type="button" class="btn btn-warning btn-block"
                            id="btn-save-audit-adjustment"><i class="fa-solid fa-scale-balanced"></i>
                            Ajustar e Igualar a Físico</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail-card" style="grid-column: 1 / -1;">
            <h3>Historial de Movimientos</h3>
            <div class="table-container" style="max-height: 250px;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Cantidad</th>
                            <th>Concepto / Motivo</th>
                        </tr>
                    </thead>
                    <tbody id="product-movements-tbody"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>
````

## File: src/client-http/views/product-form.html
````html
<div id="view-product-form" class="view">
    <form id="product-form" class="modern-form">
        <input type="hidden" id="form-product-id">
        <div class="form-grid">
            <div class="form-section">
                <h3><i class="fa-solid fa-box"></i> Datos Generales</h3>
                <div class="form-group">
                    <label>Nombre del Producto / Refacción</label>
                    <input type="text" id="f-product-name" required
                        placeholder="Ej. Pantalla iPhone 11 OEM">
                </div>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Código / SKU</label>
                        <input type="text" id="f-product-code" placeholder="Opcional (se autogenera)">
                    </div>
                    <div class="form-group half">
                        <label>Categoría</label>
                        <select id="f-product-category">
                            <option value="Refacciones">Refacciones</option>
                            <option value="Accesorios">Accesorios</option>
                            <option value="Herramientas">Herramientas</option>
                            <option value="Servicios">Servicios</option>
                            <option value="Otros">Otros</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Ubicación física en Taller</label>
                    <input type="text" id="f-product-location" placeholder="Ej. Gaveta A-12, Estante 2">
                </div>
            </div>
            <div class="form-section">
                <h3><i class="fa-solid fa-calculator"></i> Existencias y Costos</h3>
                <div class="form-row">
                    <div class="form-group half">
                        <label id="lbl-product-stock">Existencia Inicial</label>
                        <input type="number" step="1" id="f-product-stock" value="0" min="0">
                    </div>
                    <div class="form-group half">
                        <label>Stock Mínimo (Alerta)</label>
                        <input type="number" step="1" id="f-product-min-stock" value="1" min="0">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Precio Costo ($)</label>
                        <input type="number" step="1" id="f-product-cost-price" value="0" min="0">
                    </div>
                    <div class="form-group half">
                        <label>Precio Venta ($)</label>
                        <input type="number" step="1" id="f-product-sale-price" value="0" min="0">
                    </div>
                </div>
            </div>
            <div class="form-section full-width">
                <h3><i class="fa-solid fa-align-left"></i> Descripción / Detalles</h3>
                <div class="form-group">
                    <label>Descripción detallada</label>
                    <textarea id="f-product-description" rows="3"
                        placeholder="Ej. Calidad original, compatible con modelos A2111, A2223..."></textarea>
                </div>
            </div>
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-secondary"
                id="btn-cancel-product-form">Cancelar</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-save"></i> Guardar
                Producto</button>
        </div>
    </form>
</div>
````

## File: src/client-http/views/reports.html
````html
<div id="view-reports" class="view">
    <div class="detail-header">
        <div>
            <h2 class="sale-register-title"><i class="fa-solid fa-chart-line"></i> Reportes</h2>
            <span class="badge sale-register-badge"><i class="fa-solid fa-file-invoice-dollar"></i>
                Finanzas & Operaciones</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-pdf" id="btn-export-report-pdf"><i
                    class="fa-solid fa-file-pdf"></i> Exportar PDF</button>
        </div>
    </div>
    <div class="detail-card" style="margin-bottom: 20px;">
        <div class="form-grid"
            style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; align-items: flex-end;">
            <div class="form-group">
                <label>Tipo de Reporte</label>
                <select id="report-type" class="date-input" style="width: 100%;">
                    <option value="consolidated">Consolidado (Ventas y Órdenes)</option>
                    <option value="sales">Solo Ventas</option>
                    <option value="orders">Solo Órdenes / Taller</option>
                </select>
            </div>
            <div class="form-group">
                <label>Fecha Inicio</label>
                <input type="date" id="report-start-date" class="date-input" style="width: 100%;">
            </div>
            <div class="form-group">
                <label>Fecha Fin</label>
                <input type="date" id="report-end-date" class="date-input" style="width: 100%;">
            </div>
            <div class="form-group" style="display: flex; gap: 8px;">
                <button type="button" class="btn btn-primary" id="btn-generate-report"
                    style="flex: 1; height: 38px;"><i class="fa-solid fa-rotate"></i> Generar</button>
            </div>
        </div>
        <div class="report-date-shortcuts"
            style="margin-top: 15px; display: flex; flex-wrap: wrap; gap: 8px;">
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="today">Hoy</button>
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="week">Esta semana</button>
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="month">Este mes</button>
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="last30">Últimos 30 días</button>
        </div>
    </div>
    <div class="dashboard-kpis-grid" style="margin-bottom: 25px;">
        <div class="kpi-card" id="kpi-report-caja">
            <div class="kpi-icon" style="background: var(--success-soft); color: var(--success);"><i
                    class="fa-solid fa-cash-register"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Ingreso de Caja</span>
                <h2 class="kpi-value" id="val-report-caja">$0.00</h2>
                <span class="kpi-subtext" id="sub-report-caja">Ventas + Abonos</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-report-sales">
            <div class="kpi-icon" style="background: var(--primary-soft); color: var(--primary-color);">
                <i class="fa-solid fa-shopping-bag"></i>
            </div>
            <div class="kpi-info">
                <span class="kpi-label">Ventas Completadas</span>
                <h2 class="kpi-value" id="val-report-sales">$0.00</h2>
                <span class="kpi-subtext" id="sub-report-sales">0 transacciones</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-report-orders-pay">
            <div class="kpi-icon" style="background: var(--info-soft); color: var(--info);"><i
                    class="fa-solid fa-hand-holding-dollar"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Abonos Recibidos</span>
                <h2 class="kpi-value" id="val-report-orders-pay">$0.00</h2>
                <span class="kpi-subtext" id="sub-report-orders-pay">0 cobros</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-report-orders-qty">
            <div class="kpi-icon" style="background: var(--accent-soft); color: var(--accent-color);"><i
                    class="fa-solid fa-wrench"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Órdenes Nuevas</span>
                <h2 class="kpi-value" id="val-report-orders-qty">0</h2>
                <span class="kpi-subtext" id="sub-report-orders-qty">Saldo pendiente: $0.00</span>
            </div>
        </div>
    </div>
    <div id="report-sales-section" class="detail-card" style="margin-bottom: 25px;" hidden>
        <h3
            style="margin-bottom: 12px; font-size: var(--font-size-md); font-weight: 600; color: var(--text-color);">
            <i class="fa-solid fa-cart-shopping"></i> Listado de Ventas
        </h3>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Folio</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Total</th>
                        <th>Método</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody id="reports-sales-tbody"></tbody>
            </table>
        </div>
    </div>
    <div id="report-orders-section" class="detail-card" style="margin-bottom: 25px;" hidden>
        <h3
            style="margin-bottom: 12px; font-size: var(--font-size-md); font-weight: 600; color: var(--text-color);">
            <i class="fa-solid fa-wrench"></i> Órdenes de Servicio Creadas
        </h3>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Folio</th>
                        <th>Cliente</th>
                        <th>Equipo</th>
                        <th>Estado</th>
                        <th>Costo Total</th>
                        <th>Saldo</th>
                    </tr>
                </thead>
                <tbody id="reports-orders-tbody"></tbody>
            </table>
        </div>
    </div>
    <div id="report-payments-section" class="detail-card" style="margin-bottom: 25px;" hidden>
        <h3
            style="margin-bottom: 12px; font-size: var(--font-size-md); font-weight: 600; color: var(--text-color);">
            <i class="fa-solid fa-receipt"></i> Abonos y Anticipos en Período
        </h3>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Folio Orden</th>
                        <th>Fecha Cobro</th>
                        <th>Cliente</th>
                        <th>Método</th>
                        <th>Monto</th>
                    </tr>
                </thead>
                <tbody id="reports-payments-tbody"></tbody>
            </table>
        </div>
    </div>
</div>
````

## File: src/client-http/views/sale-detail.html
````html
<div id="view-sale-detail" class="view">
    <div class="detail-header">
        <div>
            <h2 id="sale-detail-folio">Venta ---</h2>
            <span id="sale-detail-status" class="badge">---</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-secondary" id="btn-back-sales"><i
                    class="fa-solid fa-arrow-left"></i> Ventas</button>
            <button type="button" class="btn btn-pdf" id="btn-sale-ticket"><i
                    class="fa-solid fa-file-pdf"></i> Ticket/PDF</button>
            <button type="button" class="btn btn-wa" id="btn-sale-whatsapp"><i
                    class="fa-brands fa-whatsapp"></i> WhatsApp</button>
            <button type="button" class="btn btn-danger" id="btn-cancel-sale"><i
                    class="fa-solid fa-ban"></i> Cancelar venta</button>
        </div>
    </div>
    <div class="detail-grid">
        <div class="detail-column detail-column-left">
            <div class="detail-card">
                <h3>Datos generales</h3>
                <div class="detail-summary-grid">
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Fecha</span>
                        <strong id="sale-detail-date">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Cliente</span>
                        <strong id="sale-detail-customer">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Teléfono</span>
                        <strong id="sale-detail-phone">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Método de pago</span>
                        <strong id="sale-detail-payment">--</strong>
                    </div>
                </div>
                <p class="date-meta"
                    style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                    <strong>Nota:</strong> <span id="sale-detail-note">--</span>
                    <button type="button" class="btn btn-sm btn-link" id="btn-edit-sale-note"
                        title="Editar nota"
                        style="padding: 0; color: var(--primary-color); background: none; border: none; cursor: pointer; display: inline-flex; align-items: center;">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                </p>
                <div id="sale-detail-note-edit-box"
                    style="margin-bottom: 12px; display: flex; flex-direction: column; gap: 8px;"
                    hidden>
                    <textarea id="sale-detail-note-input" rows="2"
                        style="width: 100%; padding: 8px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-body); color: var(--text-color); font-family: inherit; font-size: var(--font-size-sm); resize: vertical; outline: none;"></textarea>
                    <div style="display: flex; gap: 8px; justify-content: flex-end;">
                        <button type="button" class="btn btn-sm btn-secondary"
                            id="btn-cancel-sale-note-edit"
                            style="padding: 4px 10px; font-size: var(--font-size-xs);">Cancelar</button>
                        <button type="button" class="btn btn-sm btn-primary" id="btn-save-sale-note"
                            style="padding: 4px 10px; font-size: var(--font-size-xs);">Guardar</button>
                    </div>
                </div>
                <p class="date-meta" id="sale-cancel-reason-line" hidden><strong>Motivo de
                        cancelación:</strong> <span id="sale-detail-cancel-reason">--</span></p>
            </div>
        </div>
        <div class="detail-column detail-column-right">
            <div class="detail-card">
                <h3>Resumen de cobro</h3>
                <div class="sale-totals">
                    <div><span>Subtotal</span><strong>$<span
                                id="sale-detail-subtotal">0.00</span></strong></div>
                    <div><span>Descuento</span><strong>$<span
                                id="sale-detail-discount">0.00</span></strong></div>
                    <div><span>Total</span><strong>$<span id="sale-detail-total">0.00</span></strong>
                    </div>
                    <div><span>Recibido</span><strong>$<span
                                id="sale-detail-received">0.00</span></strong></div>
                    <div><span>Cambio</span><strong>$<span id="sale-detail-change">0.00</span></strong>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail-card" style="grid-column: 1 / -1;">
            <h3>Detalle de conceptos</h3>
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Descripción</th>
                            <th>Cantidad</th>
                            <th>Precio unitario</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody id="sale-detail-items"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>
````

## File: src/client-http/views/sale-form.html
````html
<div id="view-sale-form" class="view">
    <div class="detail-header">
        <div>
            <h2 class="sale-register-title"><i class="fa-solid fa-cash-register"></i> Caja</h2>
            <span class="badge sale-register-badge"><i class="fa-solid fa-arrow-trend-up"></i>
                Entradas</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-secondary" id="btn-cancel-sale-form"><i
                    class="fa-solid fa-arrow-left"></i> Volver</button>
            <button type="button" class="btn btn-success" id="btn-complete-sale"><i
                    class="fa-solid fa-check"></i> Finalizar venta</button>
        </div>
    </div>
    <div class="sale-layout">
        <div class="detail-card sale-entry-card">
            <h3>Agregar concepto</h3>
            <div class="sale-item-form">
                <div class="form-group sale-description-field" style="position: relative;">
                    <label>Descripción del producto o servicio</label>
                    <input type="text" id="sale-item-description"
                        placeholder="Ej. Cargador, mica, servicio express" autocomplete="off">
                    <div id="sale-autocomplete-list" class="autocomplete-suggestions" hidden></div>
                </div>
                <div class="form-group">
                    <label>Cantidad</label>
                    <input type="number" step="1" min="1" id="sale-item-quantity" class="date-input"
                        value="1">
                </div>
                <div class="form-group">
                    <label>Precio unitario</label>
                    <input type="number" step="1" min="0" id="sale-item-price" class="date-input"
                        placeholder="0">
                </div>
                <button type="button" class="btn btn-primary" id="btn-add-sale-item"><i
                        class="fa-solid fa-plus"></i> Agregar al carrito</button>
            </div>
            <div class="sale-cart-list" id="sale-cart-list">
                <table class="table" style="width: 100%; text-align: left; margin-bottom: 0;">
                    <tbody id="sale-cart-tbody"></tbody>
                </table>
            </div>
        </div>
        <div class="detail-card sale-summary-card">
            <div class="sale-summary-header">
                <div>
                    <h3>Cobro</h3>
                    <p>Revisa el total antes de finalizar la venta.</p>
                </div>
            </div>
            <div class="sale-totals sale-totals-primary">
                <div><span>Subtotal</span><strong>$<span id="sale-subtotal">0.00</span></strong></div>
                <div><span>Descuento</span><strong>$<span
                            id="sale-discount-display">0.00</span></strong></div>
                <div><span>Total</span><strong>$<span id="sale-total">0.00</span></strong></div>
                <div id="sale-change-row"><span>Cambio</span><strong>$<span
                            id="sale-change">0.00</span></strong></div>
            </div>
            <div class="sale-summary-section">
                <h4>Pago</h4>
                <div class="sale-payment-grid">
                    <div class="form-group">
                        <label>Método de pago</label>
                        <select id="sale-payment-method" class="select-input">
                            <option value="Efectivo">Efectivo</option>
                            <option value="Transferencia">Transferencia</option>
                            <option value="Tarjeta">Tarjeta</option>
                            <option value="Mixto">Mixto</option>
                        </select>
                    </div>
                    <div class="form-group" id="sale-cash-received-group">
                        <label>Monto recibido</label>
                        <input type="number" step="1" min="0" id="sale-cash-received" class="date-input"
                            placeholder="0">
                    </div>
                    <div class="form-group">
                        <label>Descuento</label>
                        <input type="number" step="1" min="0" id="sale-discount" class="date-input"
                            placeholder="0">
                    </div>
                </div>
            </div>
            <div class="sale-summary-section">
                <h4>Cliente</h4>
                <div class="sale-customer-grid">
                    <div class="form-group">
                        <label>Cliente</label>
                        <input type="text" id="sale-customer-name" placeholder="Público general">
                    </div>
                    <div class="form-group">
                        <label>Teléfono</label>
                        <input type="text" id="sale-customer-phone" placeholder="Opcional">
                    </div>
                    <div class="form-group sale-note-field">
                        <label>Nota</label>
                        <textarea id="sale-note" rows="2" placeholder="Opcional"></textarea>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
````

## File: src/client-http/views/sales.html
````html
<div id="view-sales" class="view">
    <div class="sales-toolbar">
        <div class="search-bar-container sales-searchbar">
            <div class="sales-search-field">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="sales-search-input"
                    placeholder="Buscar por folio, cliente, teléfono, método o estado..."
                    class="search-input">
            </div>
            <select id="sales-status-filter" class="select-input">
                <option value="">Todos los estados</option>
                <option value="Completada">Completadas</option>
                <option value="Cancelada">Canceladas</option>
            </select>
            <button id="btn-sales-search" class="btn btn-secondary"><i class="fa-solid fa-search"></i>
                Buscar</button>
        </div>
        <button id="btn-new-sale" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Nueva
            venta</button>
    </div>
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Método</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody id="sales-tbody"></tbody>
        </table>
    </div>
</div>
````

## File: src/client-http/console.html
````html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FlashFix - Server Console</title>
    <link rel="stylesheet" href="css/console.css">
</head>
<body>
    <div class="console-container">
        <div class="console-header">
            <div class="title">FlashFix Server Console</div>
            <div class="status">Estado: <span id="ws-status" class="disconnected">Desconectado</span></div>
        </div>
        <div class="console-output" id="output">
        </div>
        <div class="console-input-container">
            <span class="prompt">&gt;</span>
            <input type="text" id="command-input" class="console-input" placeholder="Escribe un comando (ej. help, status, clients)..." autocomplete="off" autofocus>
        </div>
    </div>
    <script src="js/console.js"></script>
</body>
</html>
````

## File: src/main/config.service.js
````javascript
function getConfigPath()
⋮----
function getAppConfig()
⋮----
function saveAppConfig(newConfig)
````

## File: src/main/evidence-session.service.js
````javascript
function sha256(value)
⋮----
function getEvidenceSessionMinutes()
⋮----
function getNowIso()
⋮----
function getSessionState(session)
⋮----
function hydrateSession(session)
⋮----
function getLatestSessionForOrder(orderId)
⋮----
function getActiveSessionForOrder(orderId)
⋮----
function getSessionByToken(orderId, token)
⋮----
function markSessionClosed(sessionId, orderId)
⋮----
function closeActiveSessionsForOrder(orderId)
⋮----
function createSession(orderId)
⋮----
function ensureFreshSession(orderId)
⋮----
function validateSessionToken(orderId, token)
⋮----
function closeSession(sessionId, orderId)
⋮----
function closeLatestSession(orderId)
````

## File: src/main/inventory-server.service.js
````javascript
function getLocalIPv4()
⋮----
function buildBaseUrl(port)
⋮----
async function startInventoryServer(options =
⋮----
// API to fetch a single product details by its SKU/Code
⋮----
const attemptListen = (portToUse) =>
⋮----
function stopInventoryServer()
⋮----
function getInventoryServerStatus()
````

## File: src/main/inventory.service.js
````javascript
function getNextProductCode()
⋮----
function listProducts(filters =
⋮----
function getProductById(id)
⋮----
function getProductByCode(code)
⋮----
function createProduct(productData =
⋮----
// Verificar si el código ya existe
⋮----
// Registrar movimiento inicial si hay existencias
⋮----
function updateProduct(id, productData =
⋮----
// El stock se maneja con movimientos, pero si viene un ajuste directo:
⋮----
// Si hay una diferencia de existencias en el formulario, registrar el movimiento correspondiente
⋮----
function deleteProduct(id)
⋮----
function adjustStock(id, quantity, type, concept)
⋮----
// Si es salida, verificar que no quede negativo (opcional pero recomendado)
⋮----
function getProductMovements(productId)
````

## File: src/main/logger.service.js
````javascript
function formatMessage(args)
⋮----
function processLog(level, args)
⋮----
function initLogger()
⋮----
console.log = (...args) =>
⋮----
console.info = (...args) =>
⋮----
console.warn = (...args) =>
⋮----
console.error = (...args) =>
⋮----
console.debug = (...args) =>
⋮----
function setBroadcastCallback(cb)
⋮----
function getLogHistory()
````

## File: src/main/pdf-layout.js
````javascript
function safeText(value, fallback = 'N/A')
⋮----
function formatDate(value, pattern = 'DD/MM/YYYY HH:mm', fallback = 'N/A')
⋮----
function formatMoney(value)
⋮----
function getContentWidth(doc)
⋮----
function ensureSpace(doc, neededHeight)
⋮----
function drawHeader(doc,
⋮----
function drawSectionHeading(doc, title, subtitle = '')
⋮----
function drawInfoCard(doc,
⋮----
function drawKeyValueGrid(doc,
⋮----
function drawTableHeader(doc,
⋮----
function drawTableRow(doc,
⋮----
function drawSummaryBox(doc,
⋮----
function drawCallout(doc,
⋮----
function drawFlowTextSection(doc,
⋮----
function drawFooter(doc, leftText, rightText = '')
````

## File: src/main/reports.service.js
````javascript
function normalizeMoney(value)
⋮----
function formatMoney(value)
⋮----
function getReportData(params =
⋮----
async function generateReportPdf(reportData)
````

## File: src/main/tray.service.js
````javascript
function createTray(appServerStatus)
⋮----
click: () =>
⋮----
function destroyTray()
````

## File: src/preload/preload.client.js
````javascript
// ─── WebSocket ──────────────────────────────────────────────────────────────
⋮----
function connectWs()
⋮----
// Convert http:// to ws:// and https:// to wss://
⋮----
const fn = () =>
fn.cancel = () =>
⋮----
function onWsEvent(event, callback)
⋮----
function updateWsStatusBar(state)
⋮----
async function req(method, path, body)
⋮----
const get  = (path)
const post = (path, body)
const put  = (path, body)
const del  = (path)
⋮----
function showToast(message, type = 'info', duration = 4000)
⋮----
function downloadBlob(path, filename)
⋮----
getAppSettings: ()
update: (updates)
⋮----
list:           (filters) => get(`/api/orders?$
get:            (id) => get(`/api/orders/$
create:         (data)
update:         (id, data) => put(`/api/orders/$
listPayments:   (id) => get(`/api/orders/$
addPayment:     (id, data) => post(`/api/orders/$
updatePayment:  (id, paymentId, data) => put(`/api/orders/$
payOff:         (id) => post(`/api/orders/$
deliver:        (id) => post(`/api/orders/$
refreshWarranty:(id) => post(`/api/orders/$
archive:        (id) => post(`/api/orders/$
trash:          (id) => post(`/api/orders/$
restore:        (id) => post(`/api/orders/$
⋮----
list:           (filters) => get(`/api/sales?$
get:            (id) => get(`/api/sales/$
⋮----
cancel:         (id, reason) => post(`/api/sales/$
generateTicket: (sale) => downloadBlob(`/api/sales/$
openWhatsApp:   (sale) =>
updateNote:     (id, note) => put(`/api/sales/$
⋮----
list:           (filters) => get(`/api/inventory?$
get:            (id) => get(`/api/inventory/$
getByCode:      (code) => get(`/api/inventory/code/$
⋮----
update:         (id, data) => put(`/api/inventory/$
delete:         (id) => del(`/api/inventory/$
getMovements:   (id) => get(`/api/inventory/$
adjustStock:    (id, qty, type, concept) => post(`/api/inventory/$
⋮----
start:     ()
stop:      ()
getStatus: ()
⋮----
start:     () =>
stop:      () =>
getStatus: () => Promise.resolve(
⋮----
getDashboardStats: ()
⋮----
generate:   (params) => get(`/api/reports?$
exportPdf:  (reportData) => post('/api/reports/pdf', reportData).catch(() =>
⋮----
generate:        (folio) => get(`/api/orders/$
generateGeneric: (text) => get(`/api/qr/generic?text=$
⋮----
open: () =>
⋮----
generate: () =>
⋮----
getSettings:    () => Promise.resolve(
updateSettings: () =>
createBackup:   () =>
listBackups:    ()
restoreBackup:  () =>
deleteBackup:   () =>
pruneOldBackups:()
chooseDestination: ()
exportData:     () =>
importData:     () =>
onStatus:       () =>
⋮----
getCounts:            () => get('/api/maintenance/counts').catch(() => (
clearOrdersAndSales:  () =>
⋮----
start:  () =>
getInfo:       () => Promise.resolve(
close:  ()
deletePhoto:   ()
openFolder:    () =>
⋮----
uploadEvidence: () =>
getEvidence:    ()
deleteEvidence: ()
⋮----
openExternal: (url)
⋮----
relaunch: ()
⋮----
get: ()
save: (newConfig)
````

## File: src/renderer/js/backups.js
````javascript
renderBackupStatus(message, variant = 'default')
⋮----
getBackupModeLabel(mode)
⋮----
async loadBackupSettings()
⋮----
renderBackupSettings()
⋮----
async saveBackupPreferences()
⋮----
async chooseBackupFolder()
⋮----
async resetBackupFolder()
⋮----
async createBackupNow()
⋮----
async exportData()
⋮----
async importData()
⋮----
renderPortabilityStatus(message, variant = 'default')
⋮----
handleBackupTableClick(event)
⋮----
showBackupRestoreModal(backupId, backupName)
⋮----
hideBackupRestoreModal()
⋮----
async confirmRestoreBackup()
⋮----
async deleteBackup(backupId, backupName)
````

## File: src/renderer/js/charts.js
````javascript
renderDashboardChart(days = 15)
⋮----
showChartTooltip(idx, p)
⋮----
moveChartTooltip(idx)
⋮----
hideChartTooltip()
⋮----
highlightPieSegment(method, highlight)
````

## File: src/renderer/js/evidenceCapture.js
````javascript
clearEvidencePolling()
⋮----
startEvidencePolling()
⋮----
getEvidenceStatusClass(status)
⋮----
getEvidencePhotoLabel(photo)
⋮----
setEvidenceBadge(el, status)
⋮----
setQrPlaceholder(message, visible)
⋮----
isEvidenceViewerOpen()
⋮----
openEvidenceViewer(index)
⋮----
closeEvidenceViewer()
⋮----
showPreviousEvidencePhoto()
⋮----
showNextEvidencePhoto()
⋮----
renderEvidenceViewer()
⋮----
async startEvidenceCapture()
⋮----
async closeEvidenceCapture()
⋮----
async openEvidenceFolder()
⋮----
async deleteEvidencePhoto(photoId)
⋮----
async refreshEvidenceInfo(keepQr = true)
⋮----
async copyCurrentCaptureUrl()
⋮----
async openCurrentCaptureUrl()
⋮----
renderEvidenceInfo(info)
⋮----
renderEvidenceFallback(message = 'Sin sesión activa')
⋮----
renderDevPanel(info)
````

## File: src/renderer/js/reports.js
````javascript
initReports()
⋮----
setQuickDateRange(rangeType)
⋮----
async loadReport()
⋮----
renderReport(data)
⋮----
// 1. KPI Caja
⋮----
// Renderizar tabla abonos
⋮----
async exportReportPdf()
````

## File: src/renderer/views/dashboard.html
````html
<div id="view-dashboard" class="view">
    <div class="search-bar-container">
        <input type="text" id="search-input" placeholder="Buscar por Folio, Nombre, Teléfono o IMEI..."
            class="search-input">
        <select id="lifecycle-filter" class="select-input">
            <option value="active">Activas</option>
            <option value="archived">Archivadas</option>
            <option value="trash">Papelera</option>
            <option value="all">Todas</option>
        </select>
        <select id="status-filter" class="select-input">
            <option value="">Todos los Estados</option>
            <option value="Recibido">Recibido</option>
            <option value="En revisión">En revisión</option>
            <option value="En reparación">En reparación</option>
            <option value="Listo para entregar">Listo para entregar</option>
            <option value="Entregado">Entregado</option>
            <option value="En garantía">En garantía</option>
            <option value="Cancelado">Cancelado</option>
        </select>
        <select id="sort-order-filter" class="select-input">
            <option value="DESC">Más recientes primero</option>
            <option value="ASC">Más antiguos primero</option>
        </select>
        <button id="btn-search" class="btn btn-primary"><i class="fa-solid fa-search"></i>
            Buscar</button>
    </div>
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Folio</th>
                    <th>Cliente</th>
                    <th>Equipo</th>
                    <th>Estado</th>
                    <th>Garantía</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody id="orders-tbody">
            </tbody>
        </table>
    </div>
</div>
````

## File: src/renderer/views/inventory.html
````html
<div id="view-inventory" class="view">
    <div class="tabs-sublevel" style="margin-bottom: 20px;">
        <button class="tab-sub-btn active" id="tab-btn-catalog"><i
                class="fa-solid fa-boxes-stacked"></i> Catálogo</button>
        <button class="tab-sub-btn" id="tab-btn-mobile-server"><i class="fa-solid fa-server"></i>
            Servidor</button>
    </div>
    <div id="inventory-catalog-section">
        <div class="sales-toolbar">
            <div class="search-bar-container sales-searchbar">
                <div class="sales-search-field">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="inventory-search-input"
                        placeholder="Buscar por código, nombre, descripción o ubicación..."
                        class="search-input">
                </div>
                <select id="inventory-category-filter" class="select-input">
                    <option value="">Todas las categorías</option>
                    <option value="Refacciones">Refacciones</option>
                    <option value="Accesorios">Accesorios</option>
                    <option value="Herramientas">Herramientas</option>
                    <option value="Servicios">Servicios</option>
                    <option value="Otros">Otros</option>
                </select>
                <select id="inventory-stock-filter" class="select-input">
                    <option value="">Todos los niveles</option>
                    <option value="low">Stock Bajo</option>
                    <option value="out">Sin Existencias (Agotados)</option>
                    <option value="alert">Alertas (Bajo o Agotado)</option>
                </select>
                <button id="btn-inventory-search" class="btn btn-secondary"><i
                        class="fa-solid fa-search"></i>
                    Buscar</button>
            </div>
            <button id="btn-new-product" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Nuevo
                producto</button>
        </div>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Categoría</th>
                        <th>Ubicación</th>
                        <th>Existencia</th>
                        <th>Costo</th>
                        <th>P. Venta</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="inventory-tbody"></tbody>
            </table>
        </div>
    </div>
    <div id="inventory-server-section" style="display: none;">
        <div class="detail-grid"
            style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            <div class="detail-card" id="card-inventory-server-status">
                <h3>Servidor de Inventario Móvil</h3>
                <p class="date-meta" style="margin-bottom: 12px;">Activa una web local temporal para
                    buscar piezas e identificar gavetas escaneando sus códigos QR desde tu celular.</p>
                <div style="display: flex; flex-direction: column; gap: 16px; margin: 15px 0;">
                    <div class="payment-form" style="display: flex; flex-direction: column; gap: 12px;">
                        <div
                            style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                            <span class="detail-summary-label">Estado del Servidor</span>
                            <strong id="inventory-server-status-text"
                                class="badge status-cancelado">Inactivo</strong>
                        </div>
                        <div id="inventory-server-url-block"
                            style="display: none; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                            <span class="detail-summary-label">Enlace Móvil</span>
                            <strong style="color: var(--primary-light); font-size: 0.95rem;"
                                id="inventory-server-url">http://--:--</strong>
                        </div>
                    </div>
                    <div id="inventory-server-qr-wrapper"
                        style="display: none; flex-direction: column; align-items: center; gap: 8px;">
                        <span class="detail-summary-label">Escanea con tu celular para abrir</span>
                        <div
                            style="background: white; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); width: 170px; height: 170px; display: flex; align-items: center; justify-content: center;">
                            <img id="inventory-server-qr-image"
                                style="max-width: 100%; max-height: 100%;" alt="QR del Servidor">
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button type="button" class="btn btn-success btn-block"
                            id="btn-start-inventory-server" style="flex: 1;"><i
                                class="fa-solid fa-play"></i> Iniciar Servidor</button>
                        <button type="button" class="btn btn-danger btn-block"
                            id="btn-stop-inventory-server" style="flex: 1; display: none;"><i
                                class="fa-solid fa-stop"></i> Detener Servidor</button>
                    </div>
                    <div id="inventory-server-warning" class="dev-warning"
                        style="display: none; margin-top: 5px;"></div>
                </div>
            </div>
        </div>
    </div>
</div>
````

## File: src/renderer/views/order-detail.html
````html
<div id="view-order-detail" class="view">
    <div class="detail-header">
        <div>
            <h2 id="d-folio">Folio: ---</h2>
            <span id="d-status-badge" class="badge">---</span>
        </div>
        <div class="detail-actions">
            <button class="btn btn-icon btn-pdf" id="btn-d-pdf" title="Generar PDF"><i
                    class="fa-solid fa-file-pdf"></i></button>
            <button class="btn btn-wa detail-action-pill" id="btn-d-wa-received"
                title="WA: Registrado"><i class="fa-brands fa-whatsapp"></i> Ingreso</button>
            <button class="btn btn-wa detail-action-pill" id="btn-d-wa-ready" title="WA: Listo"><i
                    class="fa-brands fa-whatsapp"></i> Listo</button>
            <button class="btn btn-primary" id="btn-d-edit"><i class="fa-solid fa-pen"></i>
                Editar</button>
        </div>
    </div>
    <div class="detail-grid">
        <div class="detail-column detail-column-left">
            <div class="detail-card info-card">
                <h3>Resumen</h3>
                <div class="detail-summary-grid">
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Cliente</span>
                        <strong id="d-customer"></strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Teléfono</span>
                        <strong id="d-phone"></strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Equipo</span>
                        <strong id="d-device"></strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Falla</span>
                        <strong id="d-issue"></strong>
                    </div>
                </div>
                <div class="detail-summary-meta">
                    <span class="detail-summary-label">Creación</span>
                    <strong id="d-created-at"></strong>
                </div>
                <div class="detail-cost-strip">
                    <div class="detail-cost-item">
                        <span class="detail-summary-label">Costo Total</span>
                        <strong>$<span id="d-total"></span></strong>
                    </div>
                    <div class="detail-cost-item">
                        <span class="detail-summary-label">Anticipo</span>
                        <strong>$<span id="d-advance">--</span></strong>
                    </div>
                    <div class="detail-cost-item">
                        <span class="detail-summary-label">Saldo</span>
                        <strong>$<span id="d-balance"></span></strong>
                    </div>
                </div>
            </div>
            <div class="detail-card payments-card">
                <div class="payments-header">
                    <div>
                        <h3>Pagos</h3>
                        <p id="payment-status-note">Saldo pendiente: $0</p>
                    </div>
                    <button class="btn btn-success" id="btn-pay-off" type="button">
                        <i class="fa-solid fa-circle-check"></i> Liquidar
                    </button>
                </div>
                <div class="payment-form">
                    <div class="form-group">
                        <label>Monto del abono</label>
                        <input type="number" step="0.01" min="0.01" id="payment-amount"
                            class="date-input" placeholder="0.00">
                    </div>
                    <div class="form-group">
                        <label>Nota</label>
                        <input type="text" id="payment-note" class="date-input" placeholder="Opcional">
                    </div>
                    <button class="btn btn-primary" id="btn-add-payment" type="button">
                        <i class="fa-solid fa-plus"></i> Agregar abono
                    </button>
                </div>
                <div class="payments-list" id="payments-list"></div>
            </div>
            <div class="detail-card status-card">
                <h3>Estado</h3>
                <div class="status-updater">
                    <label>Cambiar Estado:</label>
                    <div class="status-control-row">
                        <select id="d-status-select" class="select-input status-select">
                            <option value="Recibido">Recibido</option>
                            <option value="En revisión">En revisión</option>
                            <option value="En reparación">En reparación</option>
                            <option value="Listo para entregar">Listo para entregar</option>
                            <option value="Entregado">Entregado</option>
                            <option value="En garantía">En garantía</option>
                            <option value="Cancelado">Cancelado</option>
                        </select>
                        <button class="btn btn-sm btn-success"
                            id="btn-d-update-status">Actualizar</button>
                    </div>
                </div>
                <hr class="detail-separator">
                <button class="btn btn-block btn-primary detail-deliver-button" id="btn-d-deliver"
                    type="button">
                    <i class="fa-solid fa-check-double"></i> Marcar como Entregado
                </button>
            </div>
            <div class="detail-card date-editor-card">
                <h4>Fechas</h4>
                <div class="date-editor-grid">
                    <div class="form-group">
                        <label>Fecha de entrega</label>
                        <input type="datetime-local" id="d-delivered-at" class="date-input">
                    </div>
                    <div class="form-group">
                        <label>Fin de garantía</label>
                        <input type="datetime-local" id="d-warranty-until" class="date-input">
                    </div>
                </div>
                <p class="date-meta"><strong>Garantía activada:</strong> <span
                        id="d-warranty-activated-at">--</span></p>
                <p class="warranty-status-note" id="warranty-status-note">--</p>
                <div class="warranty-refresh-banner" id="warranty-refresh-banner" hidden>
                    <strong>Garantía pendiente de actualización</strong>
                    <p>La orden volvió a estado Entregado. Actualiza la garantía para recalcular los
                        días de cobertura.</p>
                    <button class="btn btn-warning btn-block" id="btn-refresh-warranty" type="button">
                        <i class="fa-solid fa-shield-halved"></i> Actualizar garantía
                    </button>
                </div>
                <button class="btn btn-secondary btn-block" id="btn-d-save-dates" type="button">
                    <i class="fa-solid fa-floppy-disk"></i> Guardar fechas
                </button>
            </div>
            <div class="detail-card order-lifecycle-card">
                <h4>Archivo y papelera</h4>
                <p class="order-lifecycle-help">Archivar la oculta del dashboard. Mandarla a la papelera
                    la elimina automáticamente después de 30 días.</p>
                <div class="order-lifecycle-actions">
                    <button class="btn btn-secondary" id="btn-archive-order" type="button"><i
                            class="fa-solid fa-box-archive"></i> Archivar</button>
                    <button class="btn btn-danger" id="btn-trash-order" type="button"><i
                            class="fa-solid fa-trash"></i> Papelera 30 días</button>
                    <button class="btn btn-secondary" id="btn-restore-order" type="button"><i
                            class="fa-solid fa-rotate-left"></i> Restaurar</button>
                </div>
            </div>
        </div>
        <div class="detail-column detail-column-right">
            <div class="detail-card internal-note-card">
                <h3>Notas internas del técnico</h3>
                <p class="detail-note-text" id="d-internal-notes">--</p>
                <p class="detail-note-help">Solo visible para el técnico. No se imprime en el PDF ni se
                    envía por WhatsApp.</p>
            </div>
            <div class="detail-card evidence-card">
                <div class="evidence-header">
                    <div>
                        <h3>Evidencia fotográfica</h3>
                        <p class="evidence-help">Escanea este QR desde el celular del técnico para subir
                            fotos directamente a la orden.</p>
                    </div>
                    <span id="evidence-session-status" class="badge">Sin captura</span>
                </div>
                <div class="evidence-toolbar">
                    <button class="btn btn-primary" id="btn-start-capture"><i
                            class="fa-solid fa-qrcode"></i> Capturar evidencia con celular</button>
                    <button class="btn btn-secondary" id="btn-close-capture"><i
                            class="fa-solid fa-lock"></i> Cerrar captura</button>
                    <button class="btn btn-secondary" id="btn-open-evidence-folder"><i
                            class="fa-solid fa-folder-open"></i> Abrir carpeta</button>
                    <button class="btn btn-secondary" id="btn-refresh-evidence"><i
                            class="fa-solid fa-rotate"></i> Actualizar</button>
                </div>
                <div class="evidence-layout">
                    <div class="evidence-qr-panel">
                        <div class="evidence-qr-frame">
                            <img id="evidence-qr-image" alt="QR de captura de evidencia">
                            <div class="evidence-qr-placeholder" id="evidence-qr-placeholder">
                                <div class="evidence-qr-placeholder-card">
                                    <div class="evidence-qr-placeholder-mark">□□</div>
                                    <p>Toca el botón de capturar evidencia para mostrar un QR.</p>
                                </div>
                            </div>
                        </div>
                        <div class="evidence-meta-lines">
                            <p><strong>URL:</strong> <span id="evidence-capture-url">Sin sesión
                                    activa</span></p>
                            <p><strong>Estado:</strong> <span id="evidence-session-detail-status">Sin
                                    captura</span></p>
                            <p class="evidence-warning" id="evidence-network-warning"></p>
                        </div>
                    </div>
                    <div class="evidence-missing-panel">
                        <h4>Fotos faltantes</h4>
                        <ul id="evidence-missing-list" class="evidence-missing-list"></ul>
                    </div>
                </div>
                <div class="evidence-gallery" id="evidence-gallery"></div>
            </div>
        </div>
        <div class="detail-card dev-debug-card" id="dev-debug-card" hidden>
            <div class="dev-debug-header">
                <div>
                    <h3>Debug de desarrollo</h3>
                    <p>Panel interno para probar la captura sin salir a producción.</p>
                </div>
                <span class="badge badge-debug" id="dev-debug-status">DEV</span>
            </div>
            <div class="dev-debug-grid">
                <div>
                    <span class="dev-label">Servidor</span>
                    <strong id="dev-server-url">--</strong>
                </div>
                <div>
                    <span class="dev-label">IP local</span>
                    <strong id="dev-local-ip">--</strong>
                </div>
                <div>
                    <span class="dev-label">Puerto</span>
                    <strong id="dev-port">--</strong>
                </div>
                <div>
                    <span class="dev-label">Sesión</span>
                    <strong id="dev-session-state">--</strong>
                </div>
                <div class="dev-debug-full">
                    <span class="dev-label">URL de captura</span>
                    <code id="dev-capture-url">--</code>
                </div>
                <div class="dev-debug-full">
                    <span class="dev-label">Advertencia de red</span>
                    <p id="dev-network-warning" class="dev-warning">--</p>
                </div>
            </div>
            <div class="dev-debug-actions">
                <button type="button" class="btn btn-secondary" id="btn-dev-copy-url"><i
                        class="fa-solid fa-copy"></i> Copiar URL</button>
                <button type="button" class="btn btn-secondary" id="btn-dev-open-url"><i
                        class="fa-solid fa-up-right-from-square"></i> Abrir URL</button>
                <button type="button" class="btn btn-primary" id="btn-dev-regenerate"><i
                        class="fa-solid fa-qrcode"></i> Regenerar QR</button>
                <button type="button" class="btn btn-secondary" id="btn-dev-close-session"><i
                        class="fa-solid fa-lock"></i> Cerrar sesión</button>
            </div>
        </div>
    </div>
</div>
````

## File: src/renderer/views/order-form.html
````html
<div id="view-order-form" class="view">
    <form id="order-form" class="modern-form">
        <input type="hidden" id="form-order-id">
        <div class="form-grid">
            <div class="form-section">
                <h3><i class="fa-solid fa-user"></i> Datos del Cliente</h3>
                <div class="form-group">
                    <label>Nombre Completo</label>
                    <input type="text" id="f-customer_name" required>
                </div>
                <div class="form-group">
                    <label>Teléfono (WhatsApp)</label>
                    <input type="text" id="f-customer_phone">
                </div>
            </div>
            <div class="form-section">
                <h3><i class="fa-solid fa-mobile-screen"></i> Datos del Equipo</h3>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Marca</label>
                        <input type="text" id="f-device_brand" required>
                    </div>
                    <div class="form-group half">
                        <label>Modelo</label>
                        <input type="text" id="f-device_model" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Tipo</label>
                        <select id="f-device_type">
                            <option value="Celular">Celular</option>
                            <option value="Tablet">Tablet</option>
                            <option value="Laptop">Laptop</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>
                    <div class="form-group half">
                        <label>IMEI / Serie</label>
                        <input type="text" id="f-imei_serial">
                    </div>
                </div>
            </div>
            <div class="form-section full-width">
                <h3><i class="fa-solid fa-stethoscope"></i> Falla y Diagnóstico</h3>
                <div class="form-group">
                    <label>Falla Reportada por el Cliente</label>
                    <textarea id="f-reported_issue" rows="2" required></textarea>
                </div>
                <div class="form-group">
                    <label>Diagnóstico Técnico / Trabajo a Realizar</label>
                    <textarea id="f-diagnosis" rows="2"></textarea>
                </div>
                <div class="form-group">
                    <label>Notas del técnico</label>
                    <textarea id="f-internal_notes" rows="3"
                        placeholder="Observaciones internas, acuerdos o seguimiento técnico"></textarea>
                    <small class="detail-note-help">Solo visible para el técnico. No se incluye en PDF
                        ni en mensajes al cliente.</small>
                </div>
            </div>
            <div class="form-section">
                <h3><i class="fa-solid fa-money-bill-wave"></i> Costos</h3>
                <div class="form-row">
                    <div class="form-group third">
                        <label>Costo Total ($)</label>
                        <input type="number" step="1" id="f-total_cost" value="0">
                    </div>
                    <div class="form-group third">
                        <label>Anticipo ($)</label>
                        <input type="number" step="1" id="f-advance_payment" value="0">
                    </div>
                    <div class="form-group third">
                        <label>Días de Garantía</label>
                        <input type="number" id="f-warranty_days" value="30">
                    </div>
                </div>
            </div>
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-secondary"
                onclick="app.showView('dashboard')">Cancelar</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-save"></i> Guardar
                Orden</button>
        </div>
    </form>
</div>
````

## File: src/renderer/views/product-detail.html
````html
<div id="view-product-detail" class="view">
    <div class="detail-header">
        <div>
            <h2 id="d-product-code">P-0000</h2>
            <span id="d-product-stock-badge" class="badge">---</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-secondary" id="btn-back-inventory"><i
                    class="fa-solid fa-arrow-left"></i> Volver</button>
            <button type="button" class="btn btn-success" id="btn-detail-add-sale"><i
                    class="fa-solid fa-cart-plus"></i> Vender</button>
            <button type="button" class="btn btn-primary" id="btn-edit-product"><i
                    class="fa-solid fa-pen"></i> Editar</button>
            <button type="button" class="btn btn-danger" id="btn-delete-product"><i
                    class="fa-solid fa-trash"></i> Eliminar</button>
        </div>
    </div>
    <div class="detail-grid">
        <div class="detail-column detail-column-left">
            <div class="detail-card info-card">
                <h3>Información General</h3>
                <div class="detail-summary-grid">
                    <div class="detail-summary-item location-highlight">
                        <span class="detail-summary-label"><i class="fa-solid fa-tag"></i> Nombre</span>
                        <strong id="d-product-name">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label"><i class="fa-solid fa-layer-group"></i>
                            Categoría</span>
                        <strong id="d-product-category">--</strong>
                    </div>
                    <div class="detail-summary-item location-highlight">
                        <span class="detail-summary-label"><i class="fa-solid fa-map-pin"></i>
                            Ubicación</span>
                        <strong id="d-product-location">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label"><i class="fa-solid fa-align-left"></i>
                            Descripción</span>
                        <strong id="d-product-description">--</strong>
                    </div>
                </div>
                <div class="detail-summary-meta">
                    <span class="detail-summary-label"><i class="fa-solid fa-clock"></i> Creado
                        el</span>
                    <strong id="d-product-created-at">--</strong>
                </div>
            </div>
            <div class="detail-card">
                <div class="tabs-sublevel" style="margin-bottom: 15px;">
                    <button type="button" class="tab-sub-btn active" id="tab-detail-qr"><i
                            class="fa-solid fa-qrcode"></i> Código QR</button>
                    <button type="button" class="tab-sub-btn" id="tab-detail-server"><i
                            class="fa-solid fa-server"></i> Servidor Móvil</button>
                </div>
                <div id="detail-qr-tab-content">
                    <h3>Código QR para Gaveta</h3>
                    <p class="date-meta" style="margin-bottom: 12px;">Imprime o guarda este código para
                        identificar la gaveta o producto físico.</p>
                    <div style="display: flex; align-items: center; gap: 20px;">
                        <div id="product-qr-container"
                            style="background: white; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); width: 170px; height: 170px; display: flex; align-items: center; justify-content: center;">
                            <img id="product-qr-image"
                                style="max-width: 100%; max-height: 100%; display: none;"
                                alt="QR del producto">
                            <div id="product-qr-placeholder"
                                style="color: var(--text-muted); font-size: var(--font-size-xs);">
                                Generando QR...</div>
                        </div>
                        <div>
                            <button type="button" class="btn btn-secondary" id="btn-print-product-qr"><i
                                    class="fa-solid fa-print"></i> Imprimir QR</button>
                        </div>
                    </div>
                </div>
                <div id="detail-server-tab-content" style="display: none;">
                    <h3>Servidor de Almacén Móvil</h3>
                    <p class="date-meta" style="margin-bottom: 12px;">Activa una web local para buscar
                        piezas e identificar gavetas escaneando sus códigos QR desde tu celular.</p>
                    <div style="display: flex; flex-direction: column; gap: 16px; margin: 15px 0;">
                        <div class="payment-form"
                            style="display: flex; flex-direction: column; gap: 12px;">
                            <div
                                style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                                <span class="detail-summary-label">Estado del Servidor</span>
                                <strong id="detail-server-status-text"
                                    class="badge status-cancelado">Inactivo</strong>
                            </div>
                            <div id="detail-server-url-block"
                                style="display: none; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
                                <span class="detail-summary-label">Enlace Móvil</span>
                                <strong style="color: var(--primary-light); font-size: 0.95rem;"
                                    id="detail-server-url">http://--:--</strong>
                            </div>
                        </div>
                        <div id="detail-server-qr-wrapper"
                            style="display: none; flex-direction: column; align-items: center; gap: 12px; margin-top: 10px; width: 100%;">
                            <span class="detail-summary-label"
                                style="text-align: center; font-weight: 600; margin-bottom: 4px;">Escanea
                                con tu celular para abrir en el móvil</span>
                            <div class="segmented-control" id="detail-server-segmented-control"
                                style="display: flex; background: rgba(0, 0, 0, 0.15); padding: 4px; border-radius: 8px; border: 1px solid var(--border-color); width: 100%; margin-bottom: 8px;">
                                <button type="button" class="segment-btn active" id="btn-segment-main"
                                    style="flex: 1; border: none; padding: 8px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; background: var(--primary-color); color: white; outline: none; font-family: inherit;">Página
                                    Principal</button>
                                <button type="button" class="segment-btn" id="btn-segment-product"
                                    style="flex: 1; border: none; padding: 8px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; background: transparent; color: var(--text-muted); outline: none; font-family: inherit;">Este
                                    Producto</button>
                            </div>
                            <div
                                style="display: flex; justify-content: center; width: 100%; min-height: 150px; align-items: center;">
                                <div id="detail-server-main-qr-container"
                                    style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
                                    <div
                                        style="background: white; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm);">
                                        <img id="detail-server-qr-image"
                                            style="max-width: 100%; max-height: 100%;"
                                            alt="QR del Servidor Principal">
                                    </div>
                                </div>
                                <div id="detail-server-product-qr-container"
                                    style="display: none; flex-direction: column; align-items: center; gap: 8px;">
                                    <div
                                        style="background: white; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm);">
                                        <img id="detail-server-product-qr-image"
                                            style="max-width: 100%; max-height: 100%;"
                                            alt="QR de este producto">
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button type="button" class="btn btn-success btn-block"
                                id="btn-detail-start-server" style="flex: 1;"><i
                                    class="fa-solid fa-play"></i> Iniciar Servidor</button>
                            <button type="button" class="btn btn-danger btn-block"
                                id="btn-detail-stop-server" style="flex: 1; display: none;"><i
                                    class="fa-solid fa-stop"></i> Detener Servidor</button>
                        </div>
                        <div id="detail-server-warning" class="dev-warning"
                            style="display: none; margin-top: 5px;"></div>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail-column detail-column-right">
            <div class="detail-card">
                <h3>Existencias y Precios</h3>
                <div class="sale-totals" style="margin-bottom: 0;">
                    <div><span>Existencia Actual</span><strong
                            style="font-size: 1.5rem; color: var(--primary-color);"
                            id="d-product-stock">0</strong></div>
                    <div><span>Stock Mínimo</span><strong id="d-product-min-stock">0</strong></div>
                    <div><span>Precio Costo</span><strong>$<span
                                id="d-product-cost-price">0.00</span></strong></div>
                    <div><span>Precio Venta</span><strong>$<span
                                id="d-product-sale-price">0.00</span></strong></div>
                    <div><span>Valor en Inventario</span><strong>$<span
                                id="d-product-inventory-value">0.00</span></strong></div>
                    <div><span>Margen</span><strong><span
                                id="d-product-profit-margin">0</span>%</strong></div>
                </div>
            </div>
            <div class="detail-card status-card">
                <div class="tabs-sublevel" style="margin-bottom: 12px; gap: 8px;">
                    <button type="button" class="tab-sub-btn active" id="tab-adj-direct"
                        style="padding: 6px 12px; font-size: 0.8rem; flex: 1;"><i
                            class="fa-solid fa-calculator"></i> Ajuste Directo</button>
                    <button type="button" class="tab-sub-btn" id="tab-adj-audit"
                        style="padding: 6px 12px; font-size: 0.8rem; flex: 1;"><i
                            class="fa-solid fa-clipboard-check"></i> Comparar con Físico</button>
                </div>
                <div id="adj-direct-content">
                    <h3>Ajustar existencias manualmente</h3>
                    <div class="payment-form"
                        style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px;">
                        <div class="form-row">
                            <div class="form-group half">
                                <label>Cantidad</label>
                                <input type="number" step="1" id="adj-product-qty" class="date-input"
                                    placeholder="0" min="1">
                            </div>
                            <div class="form-group half">
                                <label>Tipo de Ajuste</label>
                                <select id="adj-product-type" class="select-input"
                                    style="min-height: 46px; background-position: right 14px center;">
                                    <option value="Entrada">Entrada (Sumar)</option>
                                    <option value="Salida">Salida (Restar)</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Concepto / Motivo</label>
                            <input type="text" id="adj-product-concept" class="date-input"
                                placeholder="Ej. Compra de mercancía, merma, etc.">
                        </div>
                        <button type="button" class="btn btn-success btn-block"
                            id="btn-save-stock-adjustment"><i class="fa-solid fa-circle-check"></i>
                            Aplicar Ajuste</button>
                    </div>
                </div>
                <div id="adj-audit-content" style="display: none;">
                    <h3>Comparar con Stock Físico</h3>
                    <p class="date-meta" style="margin-bottom: 12px;">Compara la cantidad digital con la
                        encontrada físicamente en la gaveta.</p>
                    <div class="payment-form"
                        style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px;">
                        <div class="sale-totals"
                            style="margin-bottom: 0; background: rgba(0,0,0,0.05); padding: 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                            <span class="detail-summary-label" style="font-weight: 600;">Existencia en
                                Sistema (Digital)</span>
                            <strong id="audit-digital-qty"
                                style="color: var(--primary-color); font-size: 1.25rem;">0</strong>
                        </div>
                        <div class="form-row">
                            <div class="form-group half">
                                <label>Cantidad en Físico</label>
                                <input type="number" step="1" id="audit-physical-qty" class="date-input"
                                    placeholder="Ej. 5" min="0">
                            </div>
                            <div class="form-group half">
                                <label>Diferencia Resultante</label>
                                <input type="text" id="audit-diff-qty" class="date-input"
                                    style="background: rgba(0,0,0,0.02); font-weight: 700; color: var(--text-muted);"
                                    readonly placeholder="--">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Concepto / Comentario</label>
                            <input type="text" id="audit-product-concept" class="date-input"
                                value="Ajuste por auditoría física de stock"
                                placeholder="Motivo del descuadre">
                        </div>
                        <button type="button" class="btn btn-warning btn-block"
                            id="btn-save-audit-adjustment"><i class="fa-solid fa-scale-balanced"></i>
                            Ajustar e Igualar a Físico</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail-card" style="grid-column: 1 / -1;">
            <h3>Historial de Movimientos</h3>
            <div class="table-container" style="max-height: 250px;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Cantidad</th>
                            <th>Concepto / Motivo</th>
                        </tr>
                    </thead>
                    <tbody id="product-movements-tbody"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>
````

## File: src/renderer/views/product-form.html
````html
<div id="view-product-form" class="view">
    <form id="product-form" class="modern-form">
        <input type="hidden" id="form-product-id">
        <div class="form-grid">
            <div class="form-section">
                <h3><i class="fa-solid fa-box"></i> Datos Generales</h3>
                <div class="form-group">
                    <label>Nombre del Producto / Refacción</label>
                    <input type="text" id="f-product-name" required
                        placeholder="Ej. Pantalla iPhone 11 OEM">
                </div>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Código / SKU</label>
                        <input type="text" id="f-product-code" placeholder="Opcional (se autogenera)">
                    </div>
                    <div class="form-group half">
                        <label>Categoría</label>
                        <select id="f-product-category">
                            <option value="Refacciones">Refacciones</option>
                            <option value="Accesorios">Accesorios</option>
                            <option value="Herramientas">Herramientas</option>
                            <option value="Servicios">Servicios</option>
                            <option value="Otros">Otros</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Ubicación física en Taller</label>
                    <input type="text" id="f-product-location" placeholder="Ej. Gaveta A-12, Estante 2">
                </div>
            </div>
            <div class="form-section">
                <h3><i class="fa-solid fa-calculator"></i> Existencias y Costos</h3>
                <div class="form-row">
                    <div class="form-group half">
                        <label id="lbl-product-stock">Existencia Inicial</label>
                        <input type="number" step="1" id="f-product-stock" value="0" min="0">
                    </div>
                    <div class="form-group half">
                        <label>Stock Mínimo (Alerta)</label>
                        <input type="number" step="1" id="f-product-min-stock" value="1" min="0">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group half">
                        <label>Precio Costo ($)</label>
                        <input type="number" step="1" id="f-product-cost-price" value="0" min="0">
                    </div>
                    <div class="form-group half">
                        <label>Precio Venta ($)</label>
                        <input type="number" step="1" id="f-product-sale-price" value="0" min="0">
                    </div>
                </div>
            </div>
            <div class="form-section full-width">
                <h3><i class="fa-solid fa-align-left"></i> Descripción / Detalles</h3>
                <div class="form-group">
                    <label>Descripción detallada</label>
                    <textarea id="f-product-description" rows="3"
                        placeholder="Ej. Calidad original, compatible con modelos A2111, A2223..."></textarea>
                </div>
            </div>
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-secondary"
                id="btn-cancel-product-form">Cancelar</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-save"></i> Guardar
                Producto</button>
        </div>
    </form>
</div>
````

## File: src/renderer/views/reports.html
````html
<div id="view-reports" class="view">
    <div class="detail-header">
        <div>
            <h2 class="sale-register-title"><i class="fa-solid fa-chart-line"></i> Reportes</h2>
            <span class="badge sale-register-badge"><i class="fa-solid fa-file-invoice-dollar"></i>
                Finanzas & Operaciones</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-pdf" id="btn-export-report-pdf"><i
                    class="fa-solid fa-file-pdf"></i> Exportar PDF</button>
        </div>
    </div>
    <div class="detail-card" style="margin-bottom: 20px;">
        <div class="form-grid"
            style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; align-items: flex-end;">
            <div class="form-group">
                <label>Tipo de Reporte</label>
                <select id="report-type" class="date-input" style="width: 100%;">
                    <option value="consolidated">Consolidado (Ventas y Órdenes)</option>
                    <option value="sales">Solo Ventas</option>
                    <option value="orders">Solo Órdenes / Taller</option>
                </select>
            </div>
            <div class="form-group">
                <label>Fecha Inicio</label>
                <input type="date" id="report-start-date" class="date-input" style="width: 100%;">
            </div>
            <div class="form-group">
                <label>Fecha Fin</label>
                <input type="date" id="report-end-date" class="date-input" style="width: 100%;">
            </div>
            <div class="form-group" style="display: flex; gap: 8px;">
                <button type="button" class="btn btn-primary" id="btn-generate-report"
                    style="flex: 1; height: 38px;"><i class="fa-solid fa-rotate"></i> Generar</button>
            </div>
        </div>
        <div class="report-date-shortcuts"
            style="margin-top: 15px; display: flex; flex-wrap: wrap; gap: 8px;">
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="today">Hoy</button>
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="week">Esta semana</button>
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="month">Este mes</button>
            <button type="button" class="btn btn-sm btn-secondary btn-report-shortcut"
                data-range="last30">Últimos 30 días</button>
        </div>
    </div>
    <div class="dashboard-kpis-grid" style="margin-bottom: 25px;">
        <div class="kpi-card" id="kpi-report-caja">
            <div class="kpi-icon" style="background: var(--success-soft); color: var(--success);"><i
                    class="fa-solid fa-cash-register"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Ingreso de Caja</span>
                <h2 class="kpi-value" id="val-report-caja">$0.00</h2>
                <span class="kpi-subtext" id="sub-report-caja">Ventas + Abonos</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-report-sales">
            <div class="kpi-icon" style="background: var(--primary-soft); color: var(--primary-color);">
                <i class="fa-solid fa-shopping-bag"></i>
            </div>
            <div class="kpi-info">
                <span class="kpi-label">Ventas Completadas</span>
                <h2 class="kpi-value" id="val-report-sales">$0.00</h2>
                <span class="kpi-subtext" id="sub-report-sales">0 transacciones</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-report-orders-pay">
            <div class="kpi-icon" style="background: var(--info-soft); color: var(--info);"><i
                    class="fa-solid fa-hand-holding-dollar"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Abonos Recibidos</span>
                <h2 class="kpi-value" id="val-report-orders-pay">$0.00</h2>
                <span class="kpi-subtext" id="sub-report-orders-pay">0 cobros</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-report-orders-qty">
            <div class="kpi-icon" style="background: var(--accent-soft); color: var(--accent-color);"><i
                    class="fa-solid fa-wrench"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Órdenes Nuevas</span>
                <h2 class="kpi-value" id="val-report-orders-qty">0</h2>
                <span class="kpi-subtext" id="sub-report-orders-qty">Saldo pendiente: $0.00</span>
            </div>
        </div>
    </div>
    <div id="report-sales-section" class="detail-card" style="margin-bottom: 25px;" hidden>
        <h3
            style="margin-bottom: 12px; font-size: var(--font-size-md); font-weight: 600; color: var(--text-color);">
            <i class="fa-solid fa-cart-shopping"></i> Listado de Ventas
        </h3>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Folio</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Total</th>
                        <th>Método</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody id="reports-sales-tbody"></tbody>
            </table>
        </div>
    </div>
    <div id="report-orders-section" class="detail-card" style="margin-bottom: 25px;" hidden>
        <h3
            style="margin-bottom: 12px; font-size: var(--font-size-md); font-weight: 600; color: var(--text-color);">
            <i class="fa-solid fa-wrench"></i> Órdenes de Servicio Creadas
        </h3>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Folio</th>
                        <th>Cliente</th>
                        <th>Equipo</th>
                        <th>Estado</th>
                        <th>Costo Total</th>
                        <th>Saldo</th>
                    </tr>
                </thead>
                <tbody id="reports-orders-tbody"></tbody>
            </table>
        </div>
    </div>
    <div id="report-payments-section" class="detail-card" style="margin-bottom: 25px;" hidden>
        <h3
            style="margin-bottom: 12px; font-size: var(--font-size-md); font-weight: 600; color: var(--text-color);">
            <i class="fa-solid fa-receipt"></i> Abonos y Anticipos en Período
        </h3>
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Folio Orden</th>
                        <th>Fecha Cobro</th>
                        <th>Cliente</th>
                        <th>Método</th>
                        <th>Monto</th>
                    </tr>
                </thead>
                <tbody id="reports-payments-tbody"></tbody>
            </table>
        </div>
    </div>
</div>
````

## File: src/renderer/views/sale-detail.html
````html
<div id="view-sale-detail" class="view">
    <div class="detail-header">
        <div>
            <h2 id="sale-detail-folio">Venta ---</h2>
            <span id="sale-detail-status" class="badge">---</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-secondary" id="btn-back-sales"><i
                    class="fa-solid fa-arrow-left"></i> Ventas</button>
            <button type="button" class="btn btn-pdf" id="btn-sale-ticket"><i
                    class="fa-solid fa-file-pdf"></i> Ticket/PDF</button>
            <button type="button" class="btn btn-wa" id="btn-sale-whatsapp"><i
                    class="fa-brands fa-whatsapp"></i> WhatsApp</button>
            <button type="button" class="btn btn-danger" id="btn-cancel-sale"><i
                    class="fa-solid fa-ban"></i> Cancelar venta</button>
        </div>
    </div>
    <div class="detail-grid">
        <div class="detail-column detail-column-left">
            <div class="detail-card">
                <h3>Datos generales</h3>
                <div class="detail-summary-grid">
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Fecha</span>
                        <strong id="sale-detail-date">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Cliente</span>
                        <strong id="sale-detail-customer">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Teléfono</span>
                        <strong id="sale-detail-phone">--</strong>
                    </div>
                    <div class="detail-summary-item">
                        <span class="detail-summary-label">Método de pago</span>
                        <strong id="sale-detail-payment">--</strong>
                    </div>
                </div>
                <p class="date-meta"
                    style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                    <strong>Nota:</strong> <span id="sale-detail-note">--</span>
                    <button type="button" class="btn btn-sm btn-link" id="btn-edit-sale-note"
                        title="Editar nota"
                        style="padding: 0; color: var(--primary-color); background: none; border: none; cursor: pointer; display: inline-flex; align-items: center;">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                </p>
                <div id="sale-detail-note-edit-box"
                    style="margin-bottom: 12px; display: flex; flex-direction: column; gap: 8px;"
                    hidden>
                    <textarea id="sale-detail-note-input" rows="2"
                        style="width: 100%; padding: 8px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-body); color: var(--text-color); font-family: inherit; font-size: var(--font-size-sm); resize: vertical; outline: none;"></textarea>
                    <div style="display: flex; gap: 8px; justify-content: flex-end;">
                        <button type="button" class="btn btn-sm btn-secondary"
                            id="btn-cancel-sale-note-edit"
                            style="padding: 4px 10px; font-size: var(--font-size-xs);">Cancelar</button>
                        <button type="button" class="btn btn-sm btn-primary" id="btn-save-sale-note"
                            style="padding: 4px 10px; font-size: var(--font-size-xs);">Guardar</button>
                    </div>
                </div>
                <p class="date-meta" id="sale-cancel-reason-line" hidden><strong>Motivo de
                        cancelación:</strong> <span id="sale-detail-cancel-reason">--</span></p>
            </div>
        </div>
        <div class="detail-column detail-column-right">
            <div class="detail-card">
                <h3>Resumen de cobro</h3>
                <div class="sale-totals">
                    <div><span>Subtotal</span><strong>$<span
                                id="sale-detail-subtotal">0.00</span></strong></div>
                    <div><span>Descuento</span><strong>$<span
                                id="sale-detail-discount">0.00</span></strong></div>
                    <div><span>Total</span><strong>$<span id="sale-detail-total">0.00</span></strong>
                    </div>
                    <div><span>Recibido</span><strong>$<span
                                id="sale-detail-received">0.00</span></strong></div>
                    <div><span>Cambio</span><strong>$<span id="sale-detail-change">0.00</span></strong>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail-card" style="grid-column: 1 / -1;">
            <h3>Detalle de conceptos</h3>
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Descripción</th>
                            <th>Cantidad</th>
                            <th>Precio unitario</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody id="sale-detail-items"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>
````

## File: src/renderer/views/sale-form.html
````html
<div id="view-sale-form" class="view">
    <div class="detail-header">
        <div>
            <h2 class="sale-register-title"><i class="fa-solid fa-cash-register"></i> Caja</h2>
            <span class="badge sale-register-badge"><i class="fa-solid fa-arrow-trend-up"></i>
                Entradas</span>
        </div>
        <div class="detail-actions">
            <button type="button" class="btn btn-secondary" id="btn-cancel-sale-form"><i
                    class="fa-solid fa-arrow-left"></i> Volver</button>
            <button type="button" class="btn btn-success" id="btn-complete-sale"><i
                    class="fa-solid fa-check"></i> Finalizar venta</button>
        </div>
    </div>
    <div class="sale-layout">
        <div class="detail-card sale-entry-card">
            <h3>Agregar concepto</h3>
            <div class="sale-item-form">
                <div class="form-group sale-description-field" style="position: relative;">
                    <label>Descripción del producto o servicio</label>
                    <input type="text" id="sale-item-description"
                        placeholder="Ej. Cargador, mica, servicio express" autocomplete="off">
                    <div id="sale-autocomplete-list" class="autocomplete-suggestions" hidden></div>
                </div>
                <div class="form-group">
                    <label>Cantidad</label>
                    <input type="number" step="1" min="1" id="sale-item-quantity" class="date-input"
                        value="1">
                </div>
                <div class="form-group">
                    <label>Precio unitario</label>
                    <input type="number" step="1" min="0" id="sale-item-price" class="date-input"
                        placeholder="0">
                </div>
                <button type="button" class="btn btn-primary" id="btn-add-sale-item"><i
                        class="fa-solid fa-plus"></i> Agregar al carrito</button>
            </div>
            <div class="sale-cart-list" id="sale-cart-list">
                <table class="table" style="width: 100%; text-align: left; margin-bottom: 0;">
                    <tbody id="sale-cart-tbody"></tbody>
                </table>
            </div>
        </div>
        <div class="detail-card sale-summary-card">
            <div class="sale-summary-header">
                <div>
                    <h3>Cobro</h3>
                    <p>Revisa el total antes de finalizar la venta.</p>
                </div>
            </div>
            <div class="sale-totals sale-totals-primary">
                <div><span>Subtotal</span><strong>$<span id="sale-subtotal">0.00</span></strong></div>
                <div><span>Descuento</span><strong>$<span
                            id="sale-discount-display">0.00</span></strong></div>
                <div><span>Total</span><strong>$<span id="sale-total">0.00</span></strong></div>
                <div id="sale-change-row"><span>Cambio</span><strong>$<span
                            id="sale-change">0.00</span></strong></div>
            </div>
            <div class="sale-summary-section">
                <h4>Pago</h4>
                <div class="sale-payment-grid">
                    <div class="form-group">
                        <label>Método de pago</label>
                        <select id="sale-payment-method" class="select-input">
                            <option value="Efectivo">Efectivo</option>
                            <option value="Transferencia">Transferencia</option>
                            <option value="Tarjeta">Tarjeta</option>
                            <option value="Mixto">Mixto</option>
                        </select>
                    </div>
                    <div class="form-group" id="sale-cash-received-group">
                        <label>Monto recibido</label>
                        <input type="number" step="1" min="0" id="sale-cash-received" class="date-input"
                            placeholder="0">
                    </div>
                    <div class="form-group">
                        <label>Descuento</label>
                        <input type="number" step="1" min="0" id="sale-discount" class="date-input"
                            placeholder="0">
                    </div>
                </div>
            </div>
            <div class="sale-summary-section">
                <h4>Cliente</h4>
                <div class="sale-customer-grid">
                    <div class="form-group">
                        <label>Cliente</label>
                        <input type="text" id="sale-customer-name" placeholder="Público general">
                    </div>
                    <div class="form-group">
                        <label>Teléfono</label>
                        <input type="text" id="sale-customer-phone" placeholder="Opcional">
                    </div>
                    <div class="form-group sale-note-field">
                        <label>Nota</label>
                        <textarea id="sale-note" rows="2" placeholder="Opcional"></textarea>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
````

## File: src/renderer/views/sales.html
````html
<div id="view-sales" class="view">
    <div class="sales-toolbar">
        <div class="search-bar-container sales-searchbar">
            <div class="sales-search-field">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="sales-search-input"
                    placeholder="Buscar por folio, cliente, teléfono, método o estado..."
                    class="search-input">
            </div>
            <select id="sales-status-filter" class="select-input">
                <option value="">Todos los estados</option>
                <option value="Completada">Completadas</option>
                <option value="Cancelada">Canceladas</option>
            </select>
            <button id="btn-sales-search" class="btn btn-secondary"><i class="fa-solid fa-search"></i>
                Buscar</button>
        </div>
        <button id="btn-new-sale" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Nueva
            venta</button>
    </div>
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Método</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody id="sales-tbody"></tbody>
        </table>
    </div>
</div>
````

## File: src/renderer/warehouse.html
````html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Almacén Móvil - ReparaCell</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        :root {
            --bg-color: #0b0f19;
            --surface-color: #161f30;
            --surface-hover: #1e293b;
            --primary-color: #3b82f6;
            --primary-light: #60a5fa;
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --border-color: rgba(148, 163, 184, 0.12);
            --radius-lg: 16px;
            --radius-md: 10px;
            --success: #10b981;
            --warning: #f59e0b;
            --danger: #ef4444;
            --shadow: 0 10px 30px rgba(0,0,0,0.3);
            --transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Outfit', sans-serif;
            -webkit-tap-highlight-color: transparent;
        }
        body {
            background-color: var(--bg-color);
            color: var(--text-main);
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            padding-bottom: 30px;
        }
        header {
            background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
            padding: 20px 16px;
            text-align: center;
            border-bottom: 1px solid var(--border-color);
            box-shadow: 0 4px 20px rgba(0,0,0,0.25);
            position: sticky;
            top: 0;
            z-index: 100;
        }
        .header-title {
            font-size: 1.25rem;
            font-weight: 700;
            letter-spacing: 0.5px;
            color: var(--text-main);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        .header-title span {
            color: var(--primary-light);
        }
        main {
            flex: 1;
            padding: 16px;
            max-width: 600px;
            width: 100%;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
        /* Search Section */
        .search-container {
            position: relative;
            display: flex;
            gap: 8px;
        }
        .search-input-wrapper {
            position: relative;
            flex: 1;
        }
        .search-input-wrapper i {
            position: absolute;
            left: 14px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--text-muted);
            font-size: 1rem;
        }
        .search-input {
            width: 100%;
            padding: 12px 12px 12px 42px;
            background-color: var(--surface-color);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            color: var(--text-main);
            font-size: 1rem;
            outline: none;
            transition: var(--transition);
        }
        .search-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
            background-color: var(--surface-hover);
        }
        .btn {
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: var(--radius-md);
            padding: 12px 20px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: var(--transition);
            display: flex;
            align-items: center;
            gap: 6px;
            justify-content: center;
        }
        .btn:active {
            transform: scale(0.95);
            background-color: #2563eb;
        }
        .btn-secondary {
            background-color: transparent;
            border: 1px solid var(--border-color);
            color: var(--text-main);
        }
        .btn-secondary:active {
            background-color: var(--surface-hover);
        }
        /* Results & Detail Section */
        .card {
            background-color: var(--surface-color);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-lg);
            padding: 16px;
            box-shadow: var(--shadow);
            transition: var(--transition);
        }
        .product-card {
            display: flex;
            flex-direction: column;
            gap: 12px;
            cursor: pointer;
            position: relative;
            overflow: hidden;
            margin-bottom: 12px;
        }
        .product-card:active {
            background-color: var(--surface-hover);
            transform: translateY(-2px);
        }
        .card-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 8px;
        }
        .product-sku {
            font-size: 0.8rem;
            font-weight: 700;
            color: var(--primary-light);
            background-color: rgba(59, 130, 246, 0.15);
            padding: 4px 8px;
            border-radius: 6px;
            letter-spacing: 0.5px;
        }
        .product-name {
            font-size: 1.1rem;
            font-weight: 600;
            margin-top: 4px;
            line-height: 1.4;
        }
        .badge {
            font-size: 0.75rem;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 6px;
            text-transform: uppercase;
        }
        .badge-ok {
            background-color: rgba(16, 185, 129, 0.15);
            color: var(--success);
        }
        .badge-low {
            background-color: rgba(245, 158, 11, 0.15);
            color: var(--warning);
        }
        .badge-out {
            background-color: rgba(239, 68, 68, 0.15);
            color: var(--danger);
        }
        .product-meta-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid var(--border-color);
            padding-top: 12px;
            margin-top: 4px;
            font-size: 0.9rem;
        }
        .product-location {
            color: var(--text-muted);
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .product-price {
            font-weight: 700;
            color: var(--text-main);
            font-size: 1.05rem;
        }
        /* Detail view elements */
        .detail-view {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
        .detail-title-section {
            text-align: center;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 16px;
        }
        .detail-title-section h2 {
            font-size: 1.4rem;
            font-weight: 700;
            margin-bottom: 6px;
        }
        .detail-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
        }
        .detail-box {
            background-color: rgba(255,255,255,0.02);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            padding: 12px;
        }
        .detail-box-label {
            font-size: 0.8rem;
            color: var(--text-muted);
            margin-bottom: 4px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .detail-box-value {
            font-size: 1.1rem;
            font-weight: 600;
        }
        .detail-box-value.stock-large {
            font-size: 1.6rem;
            color: var(--primary-light);
        }
        .detail-description {
            grid-column: 1 / -1;
        }
        .detail-description p {
            font-size: 0.95rem;
            color: var(--text-muted);
            line-height: 1.5;
            margin-top: 4px;
        }
        .loading-container {
            text-align: center;
            padding: 40px;
            color: var(--text-muted);
        }
        .loading-container i {
            font-size: 2rem;
            margin-bottom: 10px;
            color: var(--primary-color);
        }
        .empty-container {
            text-align: center;
            padding: 40px;
            color: var(--text-muted);
        }
        .empty-container i {
            font-size: 2.5rem;
            margin-bottom: 12px;
            color: var(--border-color);
        }
    </style>
</head>
<body>
    <header>
        <div class="header-title">
            <i class="fa-solid fa-boxes-stacked"></i> ReparaCell <span>Almacén</span>
        </div>
    </header>
    <main>
        <div id="search-section" class="view-panel">
            <div class="search-container">
                <div class="search-input-wrapper">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="query-input" class="search-input" placeholder="Buscar por código, nombre..." autocomplete="off">
                </div>
                <button type="button" class="btn" id="btn-search"><i class="fa-solid fa-search"></i> Buscar</button>
                <button type="button" class="btn btn-secondary" id="btn-show-all" title="Ver todo el listado"><i class="fa-solid fa-list"></i> Ver Todo</button>
            </div>
            <div style="margin-top: 16px;" id="results-container">
            </div>
        </div>
        <div id="detail-section" class="view-panel" style="display: none;">
            <div class="card detail-view">
                <div class="detail-title-section">
                    <span class="product-sku" id="det-sku">SKU</span>
                    <h2 id="det-name">Nombre de Producto</h2>
                    <span class="badge" id="det-stock-badge">Stock Status</span>
                </div>
                <div class="detail-grid">
                    <div class="detail-box">
                        <div class="detail-box-label">Ubicación Gaveta</div>
                        <div class="detail-box-value" id="det-location">--</div>
                    </div>
                    <div class="detail-box">
                        <div class="detail-box-label">Categoría</div>
                        <div class="detail-box-value" id="det-category">--</div>
                    </div>
                    <div class="detail-box">
                        <div class="detail-box-label">Existencia Física</div>
                        <div class="detail-box-value stock-large" id="det-stock">0</div>
                    </div>
                    <div class="detail-box">
                        <div class="detail-box-label">Precio al Público</div>
                        <div class="detail-box-value" style="color: var(--success);" id="det-price">$0.00</div>
                    </div>
                    <div class="detail-box detail-description">
                        <div class="detail-box-label">Descripción</div>
                        <p id="det-description">--</p>
                    </div>
                </div>
                <button type="button" class="btn btn-secondary" id="btn-back-list">
                    <i class="fa-solid fa-arrow-left"></i> Volver al listado
                </button>
            </div>
        </div>
    </main>
    <script>
        const searchSection = document.getElementById('search-section');
        const detailSection = document.getElementById('detail-section');
        const resultsContainer = document.getElementById('results-container');
        const queryInput = document.getElementById('query-input');
        const btnSearch = document.getElementById('btn-search');
        const btnBackList = document.getElementById('btn-back-list');
        const btnShowAll = document.getElementById('btn-show-all');
        // Escuchar tecla Enter
        queryInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
        btnSearch.addEventListener('click', performSearch);
        btnBackList.addEventListener('click', showSearchList);
        if (btnShowAll) {
            btnShowAll.addEventListener('click', () => {
                queryInput.value = '';
                performSearch();
            });
        }
        // Al iniciar, comprobar ruta directa de SKU /sku/:code
        window.addEventListener('DOMContentLoaded', () => {
            const pathParts = window.location.pathname.split('/');
            const skuIndex = pathParts.indexOf('sku');
            if (skuIndex !== -1 && pathParts[skuIndex + 1]) {
                const skuCode = decodeURIComponent(pathParts[skuIndex + 1]);
                loadSkuDetail(skuCode);
            } else {
                performSearch(); // Carga por defecto todos
            }
        });
        function showSearchList() {
            detailSection.style.display = 'none';
            searchSection.style.display = 'block';
            // Restaurar URL limpia sin cambiar historial de recarga
            history.pushState(null, '', '/');
            // Si el contenedor de resultados está vacío o no se ha buscado, cargar todo
            if (!resultsContainer.children.length || resultsContainer.querySelector('.loading-container') || resultsContainer.querySelector('.empty-container')) {
                performSearch();
            }
        }
        async function performSearch() {
            const query = queryInput.value.trim();
            resultsContainer.innerHTML = `
                <div class="loading-container">
                    <i class="fa-solid fa-circle-notch fa-spin"></i>
                    <p>Buscando en almacén...</p>
                </div>
            `;
            try {
                const response = await fetch(`/api/products?search=${encodeURIComponent(query)}`);
                const data = await response.json();
                if (!data.ok || !data.products || data.products.length === 0) {
                    resultsContainer.innerHTML = `
                        <div class="empty-container">
                            <i class="fa-solid fa-box-open"></i>
                            <p>No se encontraron productos.</p>
                        </div>
                    `;
                    return;
                }
                resultsContainer.innerHTML = '';
                data.products.forEach(p => {
                    const card = document.createElement('div');
                    card.className = 'card product-card';
                    let badgeClass = 'badge-ok';
                    let badgeText = 'Stock OK';
                    if (p.stock === 0) {
                        badgeClass = 'badge-out';
                        badgeText = 'Agotado';
                    } else if (p.stock <= p.min_stock) {
                        badgeClass = 'badge-low';
                        badgeText = 'Stock Bajo';
                    }
                    card.innerHTML = `
                        <div class="card-header">
                            <div>
                                <span class="product-sku">${p.code}</span>
                                <div class="product-name">${p.name}</div>
                            </div>
                            <span class="badge ${badgeClass}">${badgeText}</span>
                        </div>
                        <div class="product-meta-row">
                            <span class="product-location"><i class="fa-solid fa-location-dot"></i> ${p.location || 'Sin ubicación'}</span>
                            <span class="product-price">$${p.sale_price.toFixed(2)}</span>
                        </div>
                    `;
                    card.addEventListener('click', () => showProductDetail(p));
                    resultsContainer.appendChild(card);
                });
            } catch (err) {
                console.error(err);
                resultsContainer.innerHTML = `
                    <div class="empty-container" style="color: var(--danger);">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <p>Error de conexión con el servidor local.</p>
                    </div>
                `;
            }
        }
        async function loadSkuDetail(code) {
            resultsContainer.innerHTML = '';
            searchSection.style.display = 'none';
            detailSection.style.display = 'block';
            detailSection.innerHTML = `
                <div class="card detail-view" style="text-align: center; padding: 40px;">
                    <i class="fa-solid fa-circle-notch fa-spin" style="font-size: 2rem; color: var(--primary-color); margin-bottom: 12px;"></i>
                    <p style="color: var(--text-muted);">Cargando información del código ${code}...</p>
                </div>
            `;
            try {
                const response = await fetch(`/api/products/code/${encodeURIComponent(code)}`);
                const data = await response.json();
                if (!data.ok || !data.product) {
                    detailSection.innerHTML = `
                        <div class="card detail-view" style="text-align: center; padding: 40px;">
                            <i class="fa-solid fa-triangle-exclamation" style="font-size: 2.5rem; color: var(--danger); margin-bottom: 12px;"></i>
                            <h3 style="margin-bottom: 8px;">Código no encontrado</h3>
                            <p style="color: var(--text-muted); margin-bottom: 20px;">El código de gaveta "${code}" no existe en el inventario.</p>
                            <button type="button" class="btn btn-secondary" onclick="showSearchList()">
                                <i class="fa-solid fa-arrow-left"></i> Ir al buscador
                            </button>
                        </div>
                    `;
                    return;
                }
                // Restaurar estructura original de detalle
                detailSection.innerHTML = `
                    <div class="card detail-view">
                        <div class="detail-title-section">
                            <span class="product-sku" id="det-sku"></span>
                            <h2 id="det-name"></h2>
                            <span class="badge" id="det-stock-badge"></span>
                        </div>
                        <div class="detail-grid">
                            <div class="detail-box">
                                <div class="detail-box-label">Ubicación Gaveta</div>
                                <div class="detail-box-value" id="det-location"></div>
                            </div>
                            <div class="detail-box">
                                <div class="detail-box-label">Categoría</div>
                                <div class="detail-box-value" id="det-category"></div>
                            </div>
                            <div class="detail-box">
                                <div class="detail-box-label">Existencia Física</div>
                                <div class="detail-box-value stock-large" id="det-stock"></div>
                            </div>
                            <div class="detail-box">
                                <div class="detail-box-label">Precio al Público</div>
                                <div class="detail-box-value" style="color: var(--success);" id="det-price"></div>
                            </div>
                            <div class="detail-box detail-description">
                                <div class="detail-box-label">Descripción</div>
                                <p id="det-description"></p>
                            </div>
                        </div>
                        <button type="button" class="btn btn-secondary" onclick="showSearchList()">
                            <i class="fa-solid fa-arrow-left"></i> Volver al listado
                        </button>
                    </div>
                `;
                showProductDetail(data.product);
            } catch (err) {
                console.error(err);
            }
        }
        function showProductDetail(p) {
            searchSection.style.display = 'none';
            detailSection.style.display = 'block';
            document.getElementById('det-sku').textContent = p.code;
            document.getElementById('det-name').textContent = p.name;
            document.getElementById('det-location').textContent = p.location || 'Sin ubicación';
            document.getElementById('det-category').textContent = p.category;
            document.getElementById('det-stock').textContent = p.stock;
            document.getElementById('det-price').textContent = `$${p.sale_price.toFixed(2)}`;
            document.getElementById('det-description').textContent = p.description || 'Sin descripción';
            const badge = document.getElementById('det-stock-badge');
            badge.className = 'badge';
            if (p.stock === 0) {
                badge.classList.add('badge-out');
                badge.textContent = 'Agotado';
            } else if (p.stock <= p.min_stock) {
                badge.classList.add('badge-low');
                badge.textContent = 'Stock Bajo';
            } else {
                badge.classList.add('badge-ok');
                badge.textContent = 'Stock OK';
            }
            // Cambiar URL para reflejar la ruta del SKU sin recargar
            history.pushState(null, '', `/sku/${encodeURIComponent(p.code)}`);
        }
    </script>
</body>
</html>
````

## File: guia_basica.txt
````
========================================================================
         GUIA BASICA: MODOS DE ARRANQUE Y CONSOLA DE SERVIDOR
========================================================================

Esta guía detalla cómo funcionan los diferentes modos de la aplicación y 
cómo usar los comandos remotos desde la Consola Web.

------------------------------------------------------------------------
1. MODOS DE LA APLICACION
------------------------------------------------------------------------
FlashFix puede iniciar de 3 maneras distintas:

* full        : Modo normal. Abre la ventana principal de escritorio,
                inicia la base de datos local y levanta el servidor web.
                
* server-only : Modo servidor (headless). NO abre ninguna ventana UI.
                Se ejecuta en segundo plano, levanta la base de datos
                y el servidor web para que otros equipos se conecten.
                Ideal para dejarlo 24/7 en un servidor o Linux.
                
* client-only : Modo cliente remoto. Abre la ventana de escritorio pero
                NO carga la base de datos local. Se conecta directamente
                a otro equipo que esté ejecutando el modo 'full' o 
                'server-only'.

¿DÓNDE SE GUARDA ESTA CONFIGURACIÓN?
Toda esta configuración se guarda en un pequeño archivo de texto ubicado en:
  -> data/config.json
  
Si alguna vez necesitas cambiar el modo de arranque "por fuera" (sin abrir
la aplicación), simplemente edita ese archivo con el Bloc de Notas.
Se ve de la siguiente manera:

{
  "electron_mode": "server-only",
  "remote_server_url": "http://192.168.1.68:3861"
}


------------------------------------------------------------------------
2. CONSOLA WEB DEL SERVIDOR (DASHBOARD)
------------------------------------------------------------------------
Cuando la aplicación corre en modo 'full' o 'server-only', puedes
monitorearla y administrarla remotamente desde un navegador web.

¿CÓMO ACCEDER?
Abre cualquier navegador web y ve a la dirección de tu servidor agregando
"/console.html" al final. Ejemplo:
  http://localhost:3861/console.html
  http://192.168.1.68:3861/console.html


USO DE COMANDOS
En la barra inferior de la consola web, puedes ingresar los siguientes 
comandos y presionar ENTER:

* status
  Muestra estadísticas de salud del servidor (Tiempo encendido, memoria RAM
  en uso por el proceso de Node.js).
  
* clients
  Te dice cuántas ventanas o dispositivos están actualmente conectados
  a la aplicación web (vía WebSockets).
  
* ping
  Prueba básica de red. El servidor te contestará con "pong".

* backup
  Fuerza al servidor a crear una copia de seguridad (ZIP) de toda tu
  base de datos e imágenes en ese instante.
  
* mode <nuevo_modo>
  Cambia el modo de inicio de la aplicación y la reinicia automáticamente
  para aplicar el cambio.
  Ejemplos: 
    mode full
    mode server-only
    mode client-only http://192.168.1.100:3861
    
* clear
  Limpia todos los textos y logs de la pantalla actual de tu consola.

* exit (o quit)
  Apaga de manera segura el servidor completo y cierra el proceso.
  
* help
  Muestra la lista rápida de comandos en la pantalla.
````

## File: src/client-http/css/theme.purple-lowspec.css
````css
:root[data-theme-mode="purple-lowspec"] {
⋮----
*, *::before, *::after {
⋮----
* {
⋮----
body {
⋮----
.brand-icon-wrapper {
⋮----
.app-container {
⋮----
.sidebar {
⋮----
.btn {
⋮----
.qr-scanner-card::after {
⋮----
.nav-item:hover {
⋮----
.nav-item.active {
⋮----
.data-table tbody tr:hover {
⋮----
.glass-panel {
⋮----
.btn-primary {
.btn-primary:hover {
⋮----
.btn-success {
.btn-success:hover {
⋮----
.btn-wa {
.btn-wa:hover {
⋮----
.btn-pdf, .btn-danger {
.btn-pdf:hover, .btn-danger:hover {
⋮----
.btn-warning {
.btn-warning:hover {
⋮----
.btn-secondary, .sidebar-toggle, .secondary-button, .file-button, .clear-button {
.btn-secondary:hover, .sidebar-toggle:hover, .secondary-button:hover, .file-button:hover, .clear-button:hover {
⋮----
input, select, textarea {
⋮----
.tab-sub-btn {
⋮----
.tab-sub-btn.active {
⋮----
.tab-sub-btn:hover:not(.active) {
````

## File: src/client-http/js/dashboard.js
````javascript
async loadDashboardStats()
⋮----
renderDashboardPayments()
⋮----
renderDashboardStatus()
⋮----
renderDashboardWarranties()
⋮----
// Determinar color del badge según los días restantes
⋮----
renderDashboardReadyToDeliver()
⋮----
renderDashboardTops(type = 'marcas')
⋮----
getDashboardItemIcon(name, type)
⋮----
// Brand logo matching
⋮----
getDashboardDate(order)
````

## File: src/client-http/js/formatters.js
````javascript
toDatetimeLocalValue(value)
⋮----
const pad = (number)
⋮----
fromDatetimeLocalValue(value)
⋮----
formatDateTimeShort(value)
⋮----
formatDateShort(value)
⋮----
formatMoney(value)
⋮----
formatCompactMoney(value)
⋮----
formatBackupSize(bytes)
⋮----
formatBackupDate(value)
````

## File: src/client-http/js/orders.js
````javascript
renderOrderLifecycleActions(order)
⋮----
scheduleOrderSearch(delay = 250)
⋮----
async loadOrders()
⋮----
async saveOrder()
⋮----
async loadOrderDetail(id)
⋮----
editOrder(order)
⋮----
async saveOrderDates()
⋮----
getCurrentBalance()
⋮----
renderPayments()
⋮----
renderPaymentRow(row, payment)
⋮----
renderPaymentEditor(row, payment)
⋮----
async savePaymentEdit(paymentId, row)
⋮----
async refreshCurrentOrderPayments()
⋮----
async addPayment()
⋮----
async payOffOrder()
⋮----
renderWarrantyRefreshState(order)
⋮----
async refreshWarranty()
⋮----
async archiveCurrentOrder()
⋮----
async trashCurrentOrder()
⋮----
async restoreCurrentOrder()
⋮----
viewOrderDetailFromDashboard(orderId)
````

## File: src/client-http/views/overview.html
````html
<div id="view-overview" class="view active">
    <div class="dashboard-kpis-grid">
        <div class="kpi-card is-censored" id="kpi-caja" style="cursor: pointer;" title="Hacer clic para mostrar/ocultar saldo">
            <div class="kpi-icon"><i class="fa-solid fa-cash-register"></i></div>
            <div class="kpi-info">
                <span class="kpi-label" style="display: flex; align-items: center; gap: 8px;">
                    Caja Total
                    <i id="kpi-caja-eye" class="fa-solid fa-eye-slash" style="font-size: 0.8rem; color: var(--text-muted);"></i>
                </span>
                <h2 class="kpi-value" id="val-kpi-caja">$0.00</h2>
                <span class="kpi-subtext" id="sub-kpi-caja">Ventas: $0.00 | Abonos: $0.00</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-saldo">
            <div class="kpi-icon"><i class="fa-solid fa-hand-holding-dollar"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Saldo por Cobrar</span>
                <h2 class="kpi-value text-warning" id="val-kpi-saldo">$0.00</h2>
                <span class="kpi-subtext">Cuentas pendientes en taller</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-trabajos">
            <div class="kpi-icon"><i class="fa-solid fa-screwdriver-wrench"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Trabajos Activos</span>
                <h2 class="kpi-value text-primary" id="val-kpi-trabajos">0</h2>
                <span class="kpi-subtext">Equipos en proceso de reparación</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-garantias">
            <div class="kpi-icon"><i class="fa-solid fa-shield-halved"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Garantías Vigentes</span>
                <h2 class="kpi-value text-success" id="val-kpi-garantias">0</h2>
                <span class="kpi-subtext" id="sub-kpi-garantias">Vencidas: 0 | Pendientes: 0</span>
            </div>
        </div>
    </div>
    <div class="dashboard-row">
        <div class="dashboard-col col-7">
            <div class="detail-card chart-card">
                <div class="chart-header">
                    <div class="chart-header-title">
                        <h3><i class="fa-solid fa-chart-column"></i> Rendimiento Diario</h3>
                        <p>Evolución de ingresos y trabajos registrados</p>
                    </div>
                    <div class="chart-controls-group">
                        <div class="chart-controls">
                            <button type="button" class="btn btn-sm btn-chart-type active"
                                data-type="line" title="Gráfico de Líneas">
                                <i class="fa-solid fa-chart-line"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-chart-type" data-type="bar"
                                title="Gráfico de Barras">
                                <i class="fa-solid fa-chart-bar"></i>
                            </button>
                        </div>
                        <div class="chart-controls">
                            <button type="button" class="btn btn-sm btn-chart-toggle active"
                                data-days="15">15 días</button>
                            <button type="button" class="btn btn-sm btn-chart-toggle" data-days="30">30
                                días</button>
                        </div>
                    </div>
                </div>
                <div class="chart-legend">
                    <span class="legend-item"><span class="legend-color color-income"></span> Ingresos
                        ($)</span>
                    <span class="legend-item"><span class="legend-color color-jobs-created"></span>
                        Equipos Ingresados</span>
                    <span class="legend-item"><span class="legend-color color-jobs-delivered"></span>
                        Equipos Entregados</span>
                </div>
                <div class="chart-wrapper">
                    <div id="overview-chart-container" class="overview-chart-container">
                        <div class="chart-loading"><i class="fa-solid fa-circle-notch fa-spin"></i>
                            Cargando gráfico...</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="dashboard-col col-5">
            <div class="detail-card distribution-card">
                <div class="distribution-header">
                    <h3><i class="fa-solid fa-wallet"></i> Métodos de Pago (Ventas)</h3>
                    <div class="chart-controls">
                        <button type="button" class="btn btn-sm btn-payment-view active"
                            data-view="list" title="Vista de Barras">
                            <i class="fa-solid fa-list-ul"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-payment-view" data-view="pie"
                            title="Vista de Pastel">
                            <i class="fa-solid fa-chart-pie"></i>
                        </button>
                    </div>
                </div>
                <div class="payment-methods-distribution" id="payment-methods-list">
                </div>
                <hr class="detail-separator">
                <h3><i class="fa-solid fa-list-check"></i> Estados en Taller</h3>
                <div class="status-distribution" id="status-distribution-list">
                </div>
            </div>
        </div>
    </div>
    <div class="dashboard-row">
        <div class="dashboard-col col-7">
            <div class="detail-card table-card">
                <div class="card-header-with-action">
                    <h3><i class="fa-solid fa-clock-rotate-left"></i> Próximas Garantías a Vencer</h3>
                    <span class="badge badge-info">Acceso rápido</span>
                </div>
                <div class="table-container dashboard-table-container">
                    <table class="data-table dashboard-table">
                        <thead>
                            <tr>
                                <th>Folio</th>
                                <th>Cliente</th>
                                <th>Equipo</th>
                                <th>Vence</th>
                                <th>Restan</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="expiring-warranties-tbody">
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="dashboard-col col-5">
            <div class="detail-card tops-card">
                <h3><i class="fa-solid fa-fire"></i> Equipos y Marcas Frecuentes</h3>
                <div class="tabs-sublevel">
                    <button class="tab-sub-btn active" data-top="marcas">Marcas</button>
                    <button class="tab-sub-btn" data-top="modelos">Modelos</button>
                    <button class="tab-sub-btn" data-top="tipos">Tipos</button>
                </div>
                <div class="top-list-container" id="tops-list-content">
                </div>
            </div>
        </div>
    </div>
    <div class="dashboard-row">
        <div class="dashboard-col col-12">
            <div class="detail-card table-card">
                <div class="card-header-with-action">
                    <h3><i class="fa-solid fa-box-open"></i> Próximos por Entregar</h3>
                    <span class="badge badge-warning">Listos para entrega</span>
                </div>
                <div class="table-container dashboard-table-container">
                    <table class="data-table dashboard-table">
                        <thead>
                            <tr>
                                <th>Folio</th>
                                <th>Cliente</th>
                                <th>Teléfono</th>
                                <th>Equipo</th>
                                <th>Espera</th>
                                <th>Saldo</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="ready-to-deliver-tbody">
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
````

## File: src/main/files.service.js
````javascript
function setFilesDataPath(path)
⋮----
function getDataPath()
⋮----
function ensureDir(dir)
⋮----
function getEvidenceBaseDir()
⋮----
function getEvidenceDir(folio)
⋮----
function getPdfsDir()
⋮----
function getEvidenceRelativePath(folio, fileName)
⋮----
function getEvidenceAbsolutePath(relativePath)
⋮----
function saveEvidencePhoto(orderId, folio, sourceFilePath, type)
⋮----
function getEvidencePhotos(orderId)
⋮----
function deleteEvidencePhoto(photoId)
⋮----
function deleteOrderArtifacts(folio)
````

## File: src/main/maintenance.service.js
````javascript
function normalizeMoney(value)
⋮----
function getMaintenanceCounts()
⋮----
function clearOrdersAndSalesData()
````

## File: src/main/qr.service.js
````javascript
async function generateOrderQR(folio)
⋮----
async function generateGenericQR(text)
````

## File: src/renderer/css/theme.purple-lowspec.css
````css
:root[data-theme-mode="purple-lowspec"] {
⋮----
*, *::before, *::after {
⋮----
* {
⋮----
body {
⋮----
.brand-icon-wrapper {
⋮----
.app-container {
⋮----
.sidebar {
⋮----
.btn {
⋮----
.qr-scanner-card::after {
⋮----
.nav-item:hover {
⋮----
.nav-item.active {
⋮----
.data-table tbody tr:hover {
⋮----
.glass-panel {
⋮----
.btn-primary {
.btn-primary:hover {
⋮----
.btn-success {
.btn-success:hover {
⋮----
.btn-wa {
.btn-wa:hover {
⋮----
.btn-pdf, .btn-danger {
.btn-pdf:hover, .btn-danger:hover {
⋮----
.btn-warning {
.btn-warning:hover {
⋮----
.btn-secondary, .sidebar-toggle, .secondary-button, .file-button, .clear-button {
.btn-secondary:hover, .sidebar-toggle:hover, .secondary-button:hover, .file-button:hover, .clear-button:hover {
⋮----
input, select, textarea {
⋮----
.tab-sub-btn {
⋮----
.tab-sub-btn.active {
⋮----
.tab-sub-btn:hover:not(.active) {
````

## File: src/renderer/js/dashboard.js
````javascript
async loadDashboardStats()
⋮----
renderDashboardPayments()
⋮----
renderDashboardStatus()
⋮----
renderDashboardWarranties()
⋮----
// Determinar color del badge según los días restantes
⋮----
renderDashboardReadyToDeliver()
⋮----
renderDashboardTops(type = 'marcas')
⋮----
getDashboardItemIcon(name, type)
⋮----
// Brand logo matching
⋮----
getDashboardDate(order)
````

## File: src/renderer/js/formatters.js
````javascript
toDatetimeLocalValue(value)
⋮----
const pad = (number)
⋮----
fromDatetimeLocalValue(value)
⋮----
formatDateTimeShort(value)
⋮----
formatDateShort(value)
⋮----
formatMoney(value)
⋮----
formatCompactMoney(value)
⋮----
formatBackupSize(bytes)
⋮----
formatBackupDate(value)
````

## File: src/renderer/js/orders.js
````javascript
renderOrderLifecycleActions(order)
⋮----
scheduleOrderSearch(delay = 250)
⋮----
async loadOrders()
⋮----
async saveOrder()
⋮----
async loadOrderDetail(id)
⋮----
editOrder(order)
⋮----
async saveOrderDates()
⋮----
getCurrentBalance()
⋮----
renderPayments()
⋮----
renderPaymentRow(row, payment)
⋮----
renderPaymentEditor(row, payment)
⋮----
async savePaymentEdit(paymentId, row)
⋮----
async refreshCurrentOrderPayments()
⋮----
async addPayment()
⋮----
async payOffOrder()
⋮----
renderWarrantyRefreshState(order)
⋮----
async refreshWarranty()
⋮----
async archiveCurrentOrder()
⋮----
async trashCurrentOrder()
⋮----
async restoreCurrentOrder()
⋮----
viewOrderDetailFromDashboard(orderId)
````

## File: src/renderer/views/overview.html
````html
<div id="view-overview" class="view active">
    <div class="dashboard-kpis-grid">
        <div class="kpi-card is-censored" id="kpi-caja" style="cursor: pointer;" title="Hacer clic para mostrar/ocultar saldo">
            <div class="kpi-icon"><i class="fa-solid fa-cash-register"></i></div>
            <div class="kpi-info">
                <span class="kpi-label" style="display: flex; align-items: center; gap: 8px;">
                    Caja Total
                    <i id="kpi-caja-eye" class="fa-solid fa-eye-slash" style="font-size: 0.8rem; color: var(--text-muted);"></i>
                </span>
                <h2 class="kpi-value" id="val-kpi-caja">$0.00</h2>
                <span class="kpi-subtext" id="sub-kpi-caja">Ventas: $0.00 | Abonos: $0.00</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-saldo">
            <div class="kpi-icon"><i class="fa-solid fa-hand-holding-dollar"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Saldo por Cobrar</span>
                <h2 class="kpi-value text-warning" id="val-kpi-saldo">$0.00</h2>
                <span class="kpi-subtext">Cuentas pendientes en taller</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-trabajos">
            <div class="kpi-icon"><i class="fa-solid fa-screwdriver-wrench"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Trabajos Activos</span>
                <h2 class="kpi-value text-primary" id="val-kpi-trabajos">0</h2>
                <span class="kpi-subtext">Equipos en proceso de reparación</span>
            </div>
        </div>
        <div class="kpi-card" id="kpi-garantias">
            <div class="kpi-icon"><i class="fa-solid fa-shield-halved"></i></div>
            <div class="kpi-info">
                <span class="kpi-label">Garantías Vigentes</span>
                <h2 class="kpi-value text-success" id="val-kpi-garantias">0</h2>
                <span class="kpi-subtext" id="sub-kpi-garantias">Vencidas: 0 | Pendientes: 0</span>
            </div>
        </div>
    </div>
    <div class="dashboard-row">
        <div class="dashboard-col col-7">
            <div class="detail-card chart-card">
                <div class="chart-header">
                    <div class="chart-header-title">
                        <h3><i class="fa-solid fa-chart-column"></i> Rendimiento Diario</h3>
                        <p>Evolución de ingresos y trabajos registrados</p>
                    </div>
                    <div class="chart-controls-group">
                        <div class="chart-controls">
                            <button type="button" class="btn btn-sm btn-chart-type active"
                                data-type="line" title="Gráfico de Líneas">
                                <i class="fa-solid fa-chart-line"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-chart-type" data-type="bar"
                                title="Gráfico de Barras">
                                <i class="fa-solid fa-chart-bar"></i>
                            </button>
                        </div>
                        <div class="chart-controls">
                            <button type="button" class="btn btn-sm btn-chart-toggle active"
                                data-days="15">15 días</button>
                            <button type="button" class="btn btn-sm btn-chart-toggle" data-days="30">30
                                días</button>
                        </div>
                    </div>
                </div>
                <div class="chart-legend">
                    <span class="legend-item"><span class="legend-color color-income"></span> Ingresos
                        ($)</span>
                    <span class="legend-item"><span class="legend-color color-jobs-created"></span>
                        Equipos Ingresados</span>
                    <span class="legend-item"><span class="legend-color color-jobs-delivered"></span>
                        Equipos Entregados</span>
                </div>
                <div class="chart-wrapper">
                    <div id="overview-chart-container" class="overview-chart-container">
                        <div class="chart-loading"><i class="fa-solid fa-circle-notch fa-spin"></i>
                            Cargando gráfico...</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="dashboard-col col-5">
            <div class="detail-card distribution-card">
                <div class="distribution-header">
                    <h3><i class="fa-solid fa-wallet"></i> Métodos de Pago (Ventas)</h3>
                    <div class="chart-controls">
                        <button type="button" class="btn btn-sm btn-payment-view active"
                            data-view="list" title="Vista de Barras">
                            <i class="fa-solid fa-list-ul"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-payment-view" data-view="pie"
                            title="Vista de Pastel">
                            <i class="fa-solid fa-chart-pie"></i>
                        </button>
                    </div>
                </div>
                <div class="payment-methods-distribution" id="payment-methods-list">
                </div>
                <hr class="detail-separator">
                <h3><i class="fa-solid fa-list-check"></i> Estados en Taller</h3>
                <div class="status-distribution" id="status-distribution-list">
                </div>
            </div>
        </div>
    </div>
    <div class="dashboard-row">
        <div class="dashboard-col col-7">
            <div class="detail-card table-card">
                <div class="card-header-with-action">
                    <h3><i class="fa-solid fa-clock-rotate-left"></i> Próximas Garantías a Vencer</h3>
                    <span class="badge badge-info">Acceso rápido</span>
                </div>
                <div class="table-container dashboard-table-container">
                    <table class="data-table dashboard-table">
                        <thead>
                            <tr>
                                <th>Folio</th>
                                <th>Cliente</th>
                                <th>Equipo</th>
                                <th>Vence</th>
                                <th>Restan</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="expiring-warranties-tbody">
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="dashboard-col col-5">
            <div class="detail-card tops-card">
                <h3><i class="fa-solid fa-fire"></i> Equipos y Marcas Frecuentes</h3>
                <div class="tabs-sublevel">
                    <button class="tab-sub-btn active" data-top="marcas">Marcas</button>
                    <button class="tab-sub-btn" data-top="modelos">Modelos</button>
                    <button class="tab-sub-btn" data-top="tipos">Tipos</button>
                </div>
                <div class="top-list-container" id="tops-list-content">
                </div>
            </div>
        </div>
    </div>
    <div class="dashboard-row">
        <div class="dashboard-col col-12">
            <div class="detail-card table-card">
                <div class="card-header-with-action">
                    <h3><i class="fa-solid fa-box-open"></i> Próximos por Entregar</h3>
                    <span class="badge badge-warning">Listos para entrega</span>
                </div>
                <div class="table-container dashboard-table-container">
                    <table class="data-table dashboard-table">
                        <thead>
                            <tr>
                                <th>Folio</th>
                                <th>Cliente</th>
                                <th>Teléfono</th>
                                <th>Equipo</th>
                                <th>Espera</th>
                                <th>Saldo</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="ready-to-deliver-tbody">
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
````

## File: .gitignore
````
/data
/node_modules
/package-lock.json
/backups
````

## File: src/client-http/css/styles.css
````css
:root {
⋮----
* {
⋮----
html {
⋮----
body {
⋮----
.app-container {
⋮----
.sidebar {
⋮----
.sidebar-header {
⋮----
.sidebar-brand {
⋮----
.brand-icon-wrapper {
⋮----
.sidebar-brand:hover .brand-icon-wrapper {
⋮----
.sidebar-brand h2 {
⋮----
.sidebar-toggle {
⋮----
.sidebar-toggle:hover {
⋮----
.sidebar-nav {
⋮----
.nav-item[data-view="settings"] {
⋮----
.nav-item {
⋮----
.nav-item i {
⋮----
.nav-item span {
⋮----
.nav-item::before {
⋮----
.nav-item:hover {
⋮----
.nav-item:hover i {
⋮----
.nav-item:hover span {
⋮----
.nav-item.active {
⋮----
.nav-item.active::before {
⋮----
.nav-item.active i {
⋮----
.nav-item.active:hover {
⋮----
.nav-item.active:hover i {
⋮----
.nav-item.active:hover span {
⋮----
/* Dropdown sub-menu in sidebar */
.nav-dropdown {
⋮----
.dropdown-arrow {
⋮----
.nav-dropdown.is-open .dropdown-arrow {
⋮----
.dropdown-submenu {
⋮----
.nav-dropdown.is-open .dropdown-submenu {
⋮----
/* Collapsed sidebar adjustments */
.sidebar.is-collapsed .dropdown-arrow {
⋮----
.sidebar.is-collapsed .dropdown-submenu {
⋮----
.sidebar.is-collapsed .dropdown-submenu .nav-item {
⋮----
/* Responsive/mobile horizontal navbar support */
⋮----
#btn-toggle-otros {
⋮----
.sidebar.is-collapsed {
⋮----
.sidebar.is-collapsed .sidebar-header {
⋮----
.sidebar.is-collapsed .sidebar-brand {
⋮----
.sidebar.is-collapsed .sidebar-brand h2 {
⋮----
.sidebar.is-collapsed .sidebar-nav {
⋮----
.sidebar.is-collapsed .nav-item {
⋮----
.sidebar.is-collapsed .nav-item span {
⋮----
/* Main */
.main-content {
⋮----
.topbar {
⋮----
.topbar-left {
⋮----
.topbar h1 {
⋮----
.view-container {
⋮----
.view {
⋮----
.view.active {
⋮----
/* Buttons */
.btn {
⋮----
.btn-primary { background-color: var(--primary-color); color: white; }
.btn-primary:hover { background-color: var(--primary-hover); box-shadow: 0 10px 18px rgba(15, 91, 220, 0.18); }
⋮----
.btn-secondary { background-color: #edf3f8; color: var(--text-main); border: 1px solid #d7e1eb; }
.btn-secondary:hover { background-color: var(--secondary-hover); }
⋮----
.btn:disabled {
⋮----
.btn-success { background-color: var(--success); color: white; }
.btn-wa { background-color: var(--wa-color); color: white; }
.btn-pdf { background-color: var(--danger); color: white; }
.btn-danger { background-color: var(--danger); color: white; }
.btn-warning { background-color: var(--warning); color: #111827; }
⋮----
.btn-icon { padding: 8px; border-radius: 50%; width: 36px; height: 36px; justify-content: center;}
⋮----
.btn-block { width: 100%; justify-content: center; }
.btn-sm { padding: 6px 12px; font-size: 0.8rem; }
⋮----
/* Inputs & Forms */
.search-bar-container {
⋮----
.search-input, .select-input {
⋮----
.search-input {
.select-input {
.search-input:focus, .select-input:focus {
⋮----
#view-dashboard .search-bar-container #btn-search {
⋮----
#view-dashboard .search-bar-container #btn-search i {
⋮----
#view-dashboard .search-bar-container #search-input {
⋮----
#view-dashboard .search-bar-container #lifecycle-filter {
⋮----
#view-dashboard .search-bar-container #status-filter {
⋮----
#view-dashboard .search-bar-container #sort-order-filter {
⋮----
.modern-form {
⋮----
.form-grid {
⋮----
.form-grid > .form-section:nth-child(1) {
⋮----
.form-grid > .form-section:nth-child(2) {
⋮----
.form-grid > .form-section:nth-child(4) {
⋮----
.form-grid > .form-section:nth-child(3) {
⋮----
.form-section {
⋮----
.form-section::before {
⋮----
.form-section h3 {
⋮----
.form-section.full-width {
⋮----
.form-row {
.form-group.half { flex: 1; }
.form-group.third { flex: 1; }
⋮----
.form-group {
⋮----
.form-group label {
⋮----
.form-group input, .form-group select, .form-group textarea {
⋮----
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
⋮----
.form-actions {
⋮----
/* Table */
.table-container {
⋮----
.data-table {
⋮----
.data-table th, .data-table td {
⋮----
.data-table th {
⋮----
.data-table tbody td {
⋮----
.data-table tbody td:first-child {
⋮----
.data-table tbody tr:hover {
⋮----
.data-table tbody tr:hover td {
⋮----
.data-table .btn-sm {
⋮----
.data-table .btn-sm.btn-secondary {
⋮----
/* Badges */
.badge {
.badge.status-recibido { background: #eaf2ff; color: #175cd3; }
.badge.status-en-revisión { background: #fff1c7; color: #8a5a00; }
.badge.status-en-reparación { background: #d8ecff; color: #164f79; }
.badge.status-listo-para-entregar { background: #daf8e8; color: #077249; }
.badge.status-entregado { background: #c9f4da; color: #087443; }
.badge.status-en-garantía { background: #d1fae5; color: #065f46; }
.badge.status-cancelado { background: #fee2e2; color: #991b1b; }
⋮----
.badge.status-inventory-ok { background: #daf8e8; color: #077249; }
.badge.status-inventory-low { background: #fee2e2; color: #991b1b; }
.badge.status-inventory-out { background: #fee2e2; color: #991b1b; }
⋮----
.badge.warranty-vigente { background: #d1fae5; color: #065f46; }
.badge.warranty-vencida { background: #fee2e2; color: #991b1b; }
.badge.warranty-sin { background: #f1f5f9; color: #475569; }
.badge.warranty-pendiente { background: #fef3c7; color: #92400e; }
.badge.warranty-archivada { background: #e2e8f0; color: #334155; }
.badge.warranty-papelera { background: #fee2e2; color: #991b1b; }
.badge.evidence-status--activa { background: #d1fae5; color: #065f46; }
.badge.evidence-status--vencida { background: #fef3c7; color: #92400e; }
.badge.evidence-status--cerrada { background: #e2e8f0; color: #334155; }
⋮----
/* Badge semánticos generales */
.badge.badge-info    { background: #dbeafe; color: #1e40af; }
.badge.badge-warning { background: #fef3c7; color: #92400e; }
.badge.badge-error   { background: #fee2e2; color: #991b1b; }
.badge.badge-success { background: #d1fae5; color: #065f46; }
⋮----
/* Detail View */
.detail-header {
⋮----
.detail-actions {
⋮----
.detail-actions .btn {
⋮----
.detail-actions .btn-icon {
⋮----
.detail-action-pill {
⋮----
.detail-grid {
⋮----
.detail-column {
⋮----
.detail-card {
⋮----
.detail-note-text {
⋮----
.detail-note-help {
⋮----
.info-card h3, .evidence-card h3, .status-card h3 {
⋮----
.detail-summary-grid {
⋮----
.detail-summary-item {
⋮----
.detail-summary-item:hover {
⋮----
.detail-summary-item.location-highlight {
⋮----
.detail-summary-item.location-highlight:hover {
⋮----
.location-highlight .detail-summary-label {
.location-highlight i {
.location-highlight strong {
⋮----
.detail-summary-item strong {
⋮----
.detail-summary-label i {
⋮----
.detail-summary-meta {
⋮----
.detail-summary-meta:hover {
⋮----
.detail-summary-meta strong {
⋮----
.detail-cost-strip {
⋮----
.detail-cost-item {
⋮----
.detail-cost-item strong {
⋮----
.detail-cost-item:nth-child(3) strong {
⋮----
.payments-card {
⋮----
.payments-header {
⋮----
.payments-header h3 {
⋮----
.payment-status-note {
⋮----
.payment-status-note.is-paid {
⋮----
.payment-form {
⋮----
.payment-form .form-group {
⋮----
.payments-list {
⋮----
.payment-row {
⋮----
.payment-row > div {
⋮----
.payment-row span,
⋮----
.payment-row span {
⋮----
.payment-row small {
⋮----
.payment-row strong {
⋮----
.payment-row-actions {
⋮----
.payment-row-editing {
⋮----
.payment-edit-field {
⋮----
.payment-edit-field label {
⋮----
.payment-edit-field input {
⋮----
.payment-edit-field input:focus {
⋮----
.payment-edit-actions {
⋮----
.payments-empty {
⋮----
.sales-toolbar {
⋮----
.sales-toolbar .search-bar-container {
⋮----
.sales-searchbar {
⋮----
.sales-search-field {
⋮----
.sales-search-field i {
⋮----
.sales-search-field .search-input {
⋮----
.sales-toolbar .btn {
⋮----
#btn-new-sale {
⋮----
.sale-layout {
⋮----
.sale-register-title {
⋮----
.sale-register-title i {
⋮----
.sale-register-badge {
⋮----
.sale-entry-card,
⋮----
.sale-summary-header {
⋮----
.sale-summary-header h3 {
⋮----
.sale-summary-header p {
⋮----
.sale-summary-section {
⋮----
.sale-summary-section h4 {
⋮----
.sale-payment-grid,
⋮----
.sale-payment-grid .form-group,
⋮----
.sale-payment-grid .form-group:first-child,
⋮----
.sale-item-form {
⋮----
.sale-item-form .form-group {
⋮----
.sale-item-form input,
⋮----
.sale-summary-card textarea {
⋮----
.sale-item-form input:focus,
⋮----
.sale-cart-list {
⋮----
.sale-cart-row {
⋮----
.sale-cart-row > div {
⋮----
.sale-cart-row span {
⋮----
.sale-cart-row strong {
⋮----
.sale-totals {
⋮----
.sale-totals-primary {
⋮----
.sale-totals div {
⋮----
.sale-totals span {
⋮----
.sale-totals strong {
⋮----
.sale-totals div:nth-child(3) {
⋮----
.sale-totals div:nth-child(3) strong {
⋮----
.sale-totals-primary div:nth-child(3) {
⋮----
.sale-totals-primary div:nth-child(3) span {
⋮----
.sale-totals-primary div:nth-child(3) strong {
⋮----
.sale-detail-items-card {
⋮----
.sale-cancel-actions {
⋮----
.settings-card {
⋮----
.settings-section {
⋮----
.settings-business-field {
⋮----
.settings-header h3 {
⋮----
.settings-header p {
⋮----
.settings-warning {
⋮----
.settings-warning i {
⋮----
.settings-warning strong {
⋮----
.settings-warning p {
⋮----
.settings-meta {
⋮----
.settings-confirm-group code {
⋮----
.settings-confirm-group input {
⋮----
.settings-status {
⋮----
.settings-status.is-info {
⋮----
.settings-status.is-warning {
⋮----
.settings-status.is-success {
⋮----
.settings-status.is-error {
⋮----
.backup-section {
⋮----
.backup-destination-field {
⋮----
.backup-path-row {
⋮----
.backup-options-grid {
⋮----
.backup-toggle-field {
⋮----
.backup-toggle {
⋮----
.backup-toggle input {
⋮----
.backup-actions {
⋮----
.backup-actions .btn {
⋮----
.backup-table-container {
⋮----
.backup-table .backup-row-actions,
⋮----
.backup-row-actions .btn {
⋮----
.backup-row-actions .btn i {
⋮----
.backup-restore-warning {
⋮----
.backup-restore-details {
⋮----
.sale-cancel-modal {
⋮----
.sale-cancel-modal[hidden] {
⋮----
.sale-cancel-backdrop {
⋮----
.sale-cancel-dialog {
⋮----
.sale-cancel-header {
⋮----
.sale-cancel-eyebrow {
⋮----
.sale-cancel-header h3 {
⋮----
.sale-cancel-help {
⋮----
.sale-cancel-close {
⋮----
.sale-cancel-body textarea {
⋮----
.detail-summary-label {
⋮----
.status-updater {
⋮----
.status-updater label {
⋮----
.detail-separator {
⋮----
.status-card .detail-deliver-button {
⋮----
.date-editor-card {
⋮----
.date-editor-card h4 {
⋮----
.order-lifecycle-card h4 {
⋮----
.date-meta {
⋮----
.warranty-status-note {
⋮----
.warranty-status-note.is-ok {
⋮----
.warranty-status-note.is-pending {
⋮----
.warranty-status-note.is-idle {
⋮----
.warranty-refresh-banner {
⋮----
.warranty-refresh-banner[hidden] {
⋮----
.warranty-refresh-banner strong {
⋮----
.warranty-refresh-banner p {
⋮----
.order-lifecycle-card {
⋮----
.order-lifecycle-help {
⋮----
.order-lifecycle-actions {
⋮----
.order-lifecycle-actions .btn {
⋮----
.date-editor-grid {
⋮----
.date-input {
⋮----
.date-input:focus {
⋮----
.status-control-row {
⋮----
.status-control-row .status-select {
⋮----
.detail-deliver-button {
⋮----
.status-select {
⋮----
.status-select:hover {
⋮----
.status-select:focus {
⋮----
.evidence-header {
⋮----
.evidence-help {
⋮----
.evidence-toolbar {
⋮----
.evidence-layout {
⋮----
.evidence-qr-panel {
⋮----
.evidence-qr-frame {
⋮----
.evidence-qr-frame img {
⋮----
.evidence-qr-placeholder {
⋮----
.evidence-qr-placeholder-card {
⋮----
.evidence-qr-placeholder-mark {
⋮----
.evidence-qr-placeholder p {
⋮----
.evidence-meta-lines {
⋮----
.evidence-warning {
⋮----
.evidence-missing-panel {
⋮----
.evidence-missing-panel h4 {
⋮----
.evidence-missing-list {
⋮----
.evidence-missing-list li {
⋮----
.evidence-missing-list li.is-uploaded {
⋮----
.evidence-missing-list li.is-missing {
⋮----
/* Evidence Gallery */
.evidence-gallery {
⋮----
.evidence-item {
⋮----
.evidence-item img {
⋮----
.evidence-label {
⋮----
.evidence-delete {
⋮----
.evidence-item-actions {
⋮----
.evidence-item-actions .btn {
⋮----
.evidence-viewer {
⋮----
.evidence-viewer[hidden] {
⋮----
.evidence-viewer-backdrop {
⋮----
.evidence-viewer-dialog {
⋮----
.evidence-viewer-header {
⋮----
.evidence-viewer-title-wrap {
⋮----
.evidence-viewer-eyebrow {
⋮----
.evidence-viewer-title-wrap h3 {
⋮----
.evidence-viewer-caption {
⋮----
.evidence-viewer-header-actions {
⋮----
.evidence-viewer-counter {
⋮----
.evidence-viewer-close {
⋮----
.evidence-viewer-stage {
⋮----
.evidence-viewer-nav {
⋮----
.evidence-viewer-media {
⋮----
.evidence-viewer-media img {
⋮----
.empty-state {
⋮----
.dev-debug-card {
⋮----
.dev-debug-header {
⋮----
.dev-debug-header h3 {
⋮----
.dev-debug-header p {
⋮----
.badge-debug {
⋮----
.dev-debug-grid {
⋮----
.dev-debug-grid > div {
⋮----
.dev-debug-full {
⋮----
.dev-label {
⋮----
.dev-debug-grid strong,
⋮----
.dev-warning {
⋮----
.dev-debug-actions {
⋮----
.dev-debug-actions .btn {
⋮----
.detail-summary-grid,
⋮----
.search-bar-container,
⋮----
.form-grid > .form-section:nth-child(1),
⋮----
.form-grid > .form-section.full-width {
⋮----
.search-bar-container .btn {
⋮----
scrollbar-width: none; /* Firefox */
⋮----
.sidebar-nav::-webkit-scrollbar {
⋮----
display: none; /* WebKit */
⋮----
.sidebar.is-collapsed .sidebar-brand h2,
⋮----
.dashboard-kpis-grid {
⋮----
.kpi-card {
⋮----
.kpi-icon {
⋮----
.kpi-value {
⋮----
.kpi-label {
⋮----
.kpi-subtext {
⋮----
.dashboard-row {
⋮----
.chart-wrapper,
⋮----
.pie-chart-svg-wrapper {
⋮----
.pie-segment {
⋮----
.pie-segment:hover,
⋮----
.pie-chart-legend {
⋮----
.pie-legend-item {
⋮----
.pie-legend-value {
⋮----
.data-table th,
⋮----
.dashboard-table th {
⋮----
.dashboard-table td {
⋮----
.evidence-toolbar .btn {
⋮----
.sales-toolbar .btn,
⋮----
.backup-path-row,
⋮----
.backup-row-actions {
⋮----
.search-input,
⋮----
.payment-form,
⋮----
.payment-form .btn,
⋮----
.payment-row-actions,
⋮----
.status-control-row .btn {
⋮----
.evidence-gallery,
⋮----
.form-grid,
⋮----
#kpi-caja { --kpi-color: var(--primary-color); }
#kpi-saldo { --kpi-color: var(--warning); }
#kpi-trabajos { --kpi-color: var(--info); }
#kpi-garantias { --kpi-color: var(--success); }
⋮----
.kpi-card::before {
⋮----
.kpi-card:hover::before {
⋮----
/* Radial background glow on hover */
#kpi-caja { background-image: radial-gradient(circle at 100% 0%, rgba(15, 91, 220, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
#kpi-saldo { background-image: radial-gradient(circle at 100% 0%, rgba(245, 158, 11, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
#kpi-trabajos { background-image: radial-gradient(circle at 100% 0%, rgba(59, 130, 246, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
#kpi-garantias { background-image: radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
⋮----
.kpi-card:hover {
⋮----
/* Privacy censorship overlay */
.kpi-card.is-censored .kpi-value {
.kpi-card.is-censored .kpi-value::before {
.kpi-card.is-censored .kpi-subtext {
.kpi-card.is-censored .kpi-subtext::before {
⋮----
#kpi-caja:hover { box-shadow: 0 12px 30px rgba(15, 91, 220, 0.1), var(--shadow-sm); }
#kpi-saldo:hover { box-shadow: 0 12px 30px rgba(245, 158, 11, 0.1), var(--shadow-sm); }
#kpi-trabajos:hover { box-shadow: 0 12px 30px rgba(59, 130, 246, 0.1), var(--shadow-sm); }
#kpi-garantias:hover { box-shadow: 0 12px 30px rgba(16, 185, 129, 0.1), var(--shadow-sm); }
⋮----
.kpi-icon i {
⋮----
.kpi-card:hover .kpi-icon {
⋮----
.kpi-card:hover .kpi-icon i {
⋮----
#kpi-caja .kpi-icon {
⋮----
#kpi-saldo .kpi-icon {
⋮----
#kpi-trabajos .kpi-icon {
⋮----
#kpi-garantias .kpi-icon {
⋮----
.kpi-info {
⋮----
.kpi-value.text-primary { color: var(--primary-color); }
.kpi-value.text-warning { color: var(--warning); }
.kpi-value.text-success { color: var(--success); }
⋮----
.dashboard-col {
⋮----
.dashboard-col.col-7 {
⋮----
.dashboard-col.col-5 {
⋮----
.dashboard-col.col-12 {
⋮----
/* Gráfico Histórico */
.chart-card {
⋮----
.chart-header {
⋮----
.chart-header-title h3 {
⋮----
.chart-header-title p {
⋮----
.chart-controls-group {
⋮----
.chart-controls {
⋮----
.btn-chart-toggle, .btn-chart-type, .btn-payment-view {
⋮----
.btn-chart-toggle.active, .btn-chart-type.active, .btn-payment-view.active {
⋮----
.chart-legend {
⋮----
.legend-item {
⋮----
.legend-color {
⋮----
.legend-color.color-income {
⋮----
.legend-color.color-jobs-created {
⋮----
.legend-color.color-jobs-delivered {
⋮----
.chart-wrapper {
⋮----
.overview-chart-container {
⋮----
.chart-loading {
⋮----
/* Distribución y Listas */
.distribution-card {
⋮----
.distribution-card h3 {
⋮----
.distribution-item {
⋮----
.distribution-item-info {
⋮----
.distribution-item-name {
⋮----
.distribution-item-value {
⋮----
.distribution-bar-track {
⋮----
.distribution-bar-fill {
⋮----
/* Colores de distribución */
.bar-income { background-color: var(--primary-color); }
.bar-pending { background-color: var(--warning); }
.bar-active { background-color: var(--info); }
.bar-success { background-color: var(--success); }
.bar-accent { background-color: #8b5cf6; }
⋮----
/* Tabla del Dashboard */
.table-card {
⋮----
.card-header-with-action {
⋮----
.card-header-with-action h3 {
⋮----
.dashboard-table-container {
⋮----
.dashboard-table {
⋮----
.dashboard-table tbody td {
⋮----
.btn-table-action {
⋮----
/* Tops */
.tops-card {
⋮----
.tops-card h3 {
⋮----
.tabs-sublevel {
⋮----
.tab-sub-btn {
⋮----
.tab-sub-btn:hover {
⋮----
.tab-sub-btn.active {
⋮----
.top-list-container {
⋮----
.top-item {
⋮----
.top-item:hover {
⋮----
.top-item-left {
⋮----
.top-rank {
⋮----
.top-rank.rank-1 { background-color: #f59e0b; }
.top-rank.rank-2 { background-color: #94a3b8; }
.top-rank.rank-3 { background-color: #b45309; }
.top-rank.rank-4 { background-color: #cbd5e1; color: var(--text-muted); }
.top-rank.rank-5 { background-color: #cbd5e1; color: var(--text-muted); }
⋮----
.top-name {
⋮----
.top-count-badge {
⋮----
.dashboard-empty-msg {
⋮----
.dashboard-empty-msg i {
⋮----
/* Gráficos SVG */
.chart-svg {
⋮----
.chart-axis-line {
⋮----
.chart-grid-line {
⋮----
.chart-axis-text {
⋮----
.chart-bar {
⋮----
.chart-bar:hover {
⋮----
.chart-line {
⋮----
.chart-line.line-income {
⋮----
.chart-line.line-created {
⋮----
.chart-line.line-delivered {
⋮----
.chart-point {
⋮----
.chart-point:hover {
⋮----
.chart-point.point-income { fill: var(--primary-color); stroke: #ffffff; stroke-width: 1.5; }
.chart-point.point-created { fill: var(--warning); stroke: #ffffff; stroke-width: 1.5; }
.chart-point.point-delivered { fill: var(--success); stroke: #ffffff; stroke-width: 1.5; }
⋮----
.chart-tooltip-frame {
⋮----
.chart-tooltip-text {
⋮----
.chart-tooltip-title {
⋮----
.chart-tooltip-value {
⋮----
/* Payment distribution views */
.distribution-header {
⋮----
.distribution-header h3 {
⋮----
.pie-chart-container {
⋮----
.pie-segment:hover, .pie-segment.is-highlighted {
⋮----
.pie-legend-color {
⋮----
.pie-legend-info {
⋮----
.pie-legend-name {
⋮----
/* Top Brand/Model/Type Icons */
.top-item-icon-wrapper {
⋮----
.top-item-icon-wrapper i {
⋮----
/* Specific Brands */
.top-item-icon-wrapper.brand-apple {
.top-item-icon-wrapper.brand-samsung {
.top-item-icon-wrapper.brand-xiaomi {
.top-item-icon-wrapper.brand-huawei {
.top-item-icon-wrapper.brand-motorola {
.top-item-icon-wrapper.brand-oppo {
.top-item-icon-wrapper.brand-lg {
.top-item-icon-wrapper.brand-sony {
⋮----
/* Category Icons */
.top-item-icon-wrapper.type-icon {
⋮----
.top-item-icon-wrapper svg {
⋮----
/* Dashboard warranties table enhancements */
.folio-badge {
⋮----
.customer-cell-name {
⋮----
.device-cell {
⋮----
.device-name {
⋮----
.btn-table-action:hover {
⋮----
#clock {
⋮----
#clock i {
⋮----
.clock-date {
⋮----
.clock-divider {
⋮----
.clock-time {
⋮----
#view-dashboard .search-bar-container #search-input,
⋮----
.autocomplete-suggestions {
⋮----
.autocomplete-suggestion-item {
⋮----
.autocomplete-suggestion-item:hover {
⋮----
.autocomplete-suggestion-item:last-child {
⋮----
.suggestion-main {
⋮----
.suggestion-code {
⋮----
.suggestion-name {
⋮----
.suggestion-details {
⋮----
.suggestion-stock {
⋮----
.suggestion-stock.stock-ok {
⋮----
.suggestion-stock.stock-low {
⋮----
.suggestion-stock.stock-out {
⋮----
.suggestion-price {
⋮----
.btn-link-code {
⋮----
.btn-link-code:hover {
⋮----
.qr-scanner-card {
⋮----
.qr-scanner-card:hover {
⋮----
.qr-scanner-card::after {
⋮----
.qr-corner {
⋮----
.qr-corner-tl {
⋮----
.qr-corner-tr {
⋮----
.qr-corner-bl {
⋮----
.qr-corner-br {
⋮----
.ws-status-bar {
⋮----
.ws-status-bar.ws-disconnected {
⋮----
.ws-status-bar.ws-reconnecting {
⋮----
.ws-status-bar.ws-connected {
⋮----
.sidebar-web-badge {
⋮----
.sidebar-web-badge i {
⋮----
.toast-notification {
⋮----
.toast-notification.toast-success { border-left: 4px solid var(--success); }
.toast-notification.toast-error   { border-left: 4px solid var(--danger); }
.toast-notification.toast-warning { border-left: 4px solid var(--warning); }
.toast-notification.toast-info    { border-left: 4px solid var(--info); }
⋮----
.evidence-upload-input {
⋮----
.electron-only {
````

## File: src/client-http/js/api.js
````javascript
const BASE = '';  // same origin
⋮----
// ─── WebSocket ──────────────────────────────────────────────────────────────
⋮----
function connectWs()
⋮----
const fn = () =>
fn.cancel = () =>
⋮----
export function onWsEvent(event, callback)
⋮----
function updateWsStatusBar(state)
⋮----
async function req(method, path, body)
⋮----
const get  = (path)
const post = (path, body)
const put  = (path, body)
const del  = (path)
⋮----
function downloadBlob(path, filename)
⋮----
export function showToast(message, type = 'info', duration = 4000)
⋮----
getAppSettings: ()
update: (updates)
⋮----
list:           (filters) => get(`/api/orders?$
get:            (id) => get(`/api/orders/$
create:         (data)
update:         (id, data) => put(`/api/orders/$
listPayments:   (id) => get(`/api/orders/$
addPayment:     (id, data) => post(`/api/orders/$
updatePayment:  (id, paymentId, data) => put(`/api/orders/$
payOff:         (id) => post(`/api/orders/$
deliver:        (id) => post(`/api/orders/$
refreshWarranty:(id) => post(`/api/orders/$
archive:        (id) => post(`/api/orders/$
trash:          (id) => post(`/api/orders/$
restore:        (id) => post(`/api/orders/$
⋮----
list:           (filters) => get(`/api/sales?$
get:            (id) => get(`/api/sales/$
⋮----
cancel:         (id, reason) => post(`/api/sales/$
generateTicket: (sale) => downloadBlob(`/api/sales/$
openWhatsApp:   () =>
updateNote:     (id, note) => put(`/api/sales/$
⋮----
list:           (filters) => get(`/api/inventory?$
get:            (id) => get(`/api/inventory/$
getByCode:      (code) => get(`/api/inventory/code/$
⋮----
update:         (id, data) => put(`/api/inventory/$
delete:         (id) => del(`/api/inventory/$
getMovements:   (id) => get(`/api/inventory/$
adjustStock:    (id, qty, type, concept) => post(`/api/inventory/$
⋮----
start:     ()
stop:      ()
getStatus: ()
⋮----
getStatus: () => Promise.resolve(
⋮----
getDashboardStats: ()
⋮----
generate:   (params) => get(`/api/reports?$
exportPdf:  (reportData) => post('/api/reports/pdf', reportData).catch(() =>
⋮----
generate:        (folio) => get(`/api/orders/$
generateGeneric: (text) => get(`/api/qr/generic?text=$
⋮----
open: () =>
⋮----
generate: (order) =>
⋮----
getSettings:    () => Promise.resolve(
updateSettings: () =>
create:         () =>
list:           ()
restore:        () =>
delete:         () =>
prune:          ()
chooseDestination: ()
onStatus:       () =>
⋮----
getCounts:            () => get('/api/maintenance/counts').catch(() => (
clearOrdersAndSales:  () =>
⋮----
startCapture:  () =>
getInfo:       () => Promise.resolve(
closeCapture:  ()
deletePhoto:   ()
openFolder:    () =>
⋮----
uploadEvidence: () =>
getEvidence:    ()
deleteEvidence: ()
⋮----
export: () =>
import: () =>
````

## File: src/client-http/js/app.js
````javascript
async init()
⋮----
async loadViews()
⋮----
bindEvents()
⋮----
setupDevPanel()
⋮----
updateClock()
⋮----
setupSidebarCollapse()
⋮----
setupKpiCajaPrivacy()
⋮----
setSidebarCollapsed(collapsed, persist = true)
⋮----
toggleSidebarCollapse()
⋮----
getBusinessInitials(name)
⋮----
showView(viewId)
⋮----
getBadgeClass(status)
⋮----
getWarrantyBadgeClass(status)
````

## File: src/client-http/views/settings.html
````html
<div id="view-settings" class="view">
    <div class="detail-header">
        <div>
            <h2 class="sale-register-title"><i class="fa-solid fa-gear"></i> Configuraciones</h2>
            <span class="badge sale-register-badge"><i class="fa-solid fa-triangle-exclamation"></i>
                Producción</span>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Apariencia</h3>
                <p>Elige entre tema claro, oscuro o sigue la preferencia del sistema.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-theme-field">
                <label for="settings-theme-mode">Tema visual</label>
                <select id="settings-theme-mode" class="select-input">
                    <option value="system">Sistema</option>
                    <option value="light">Claro</option>
                    <option value="dark">Oscuro</option>
                    <option value="purple-lowspec">Morado (Bajo recursos)</option>
                </select>
            </div>
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-save-theme-mode"><i
                        class="fa-solid fa-palette"></i> Guardar tema</button>
            </div>
            <div class="settings-status" id="settings-theme-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card electron-only" id="app-mode-card">
        <div class="settings-header">
            <div>
                <h3>Modo de la Aplicación</h3>
                <p>Configura cómo arranca FlashFix en este equipo.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group">
                <label for="settings-electron-mode">Modo de Arranque</label>
                <select id="settings-electron-mode" class="select-input">
                    <option value="full">Completo (DB + Servidor + UI)</option>
                    <option value="server-only">Solo Servidor (Segundo plano, sin UI)</option>
                    <option value="client-only">Solo Cliente (Conecta a servidor remoto)</option>
                </select>
            </div>
            <div class="form-group" id="settings-remote-url-group" style="display: none;">
                <label for="settings-remote-server-url">URL del Servidor Remoto (Ej: http://192.168.1.100:3861)</label>
                <input type="url" id="settings-remote-server-url" class="date-input" placeholder="http://192.168.1.X:3861">
            </div>
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-save-electron-mode">
                    <i class="fa-solid fa-power-off"></i> Guardar y Reiniciar
                </button>
            </div>
            <div class="settings-status" id="settings-electron-mode-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Identidad del negocio</h3>
                <p>Cambia el nombre que aparece en la barra lateral, tickets, PDFs y mensajes.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-business-field">
                <label>Nombre del negocio</label>
                <input type="text" id="settings-business-name" class="date-input"
                    placeholder="ReparaCell Cabada">
            </div>
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-save-business-name"><i
                        class="fa-solid fa-floppy-disk"></i> Guardar nombre</button>
            </div>
            <div class="settings-status" id="settings-business-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Servidor Móvil de Inventario</h3>
                <p>Configura si el servidor de inventario local se iniciará automáticamente al abrir la aplicación.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-business-field" style="display: flex; align-items: center; gap: 10px; margin-bottom: 0;">
                <label class="backup-toggle" style="margin-bottom: 0;">
                    <input type="checkbox" id="settings-inventory-server-autostart">
                    <span>Iniciar servidor automáticamente al arrancar la app</span>
                </label>
            </div>
            <div class="settings-status" id="settings-inventory-server-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card backup-card electron-only">
        <div class="settings-header">
            <div>
                <h3>Respaldo de datos</h3>
                <p>Genera copias completas de la base, evidencia y PDFs. Puedes usar una carpeta
                    interna o una ruta personalizada.</p>
            </div>
        </div>
        <div class="settings-section backup-section">
            <div class="form-group backup-destination-field">
                <label>Carpeta de destino</label>
                <div class="backup-path-row">
                    <input type="text" id="backup-destination" class="date-input" readonly>
                    <button type="button" class="btn btn-secondary" id="btn-choose-backup-folder">
                        <i class="fa-solid fa-folder-open"></i> Elegir carpeta
                    </button>
                    <button type="button" class="btn btn-secondary" id="btn-reset-backup-folder">
                        <i class="fa-solid fa-rotate-left"></i> Usar predeterminada
                    </button>
                </div>
                <small class="detail-note-help" id="backup-default-path-note"></small>
            </div>
            <div class="backup-options-grid">
                <div class="form-group">
                    <label for="backup-max-backups">Máximo de backups a conservar</label>
                    <input type="number" id="backup-max-backups" class="date-input" min="1" step="1"
                        value="10">
                </div>
                <div class="form-group">
                    <label for="backup-last-auto-at">Último backup automático</label>
                    <input type="text" id="backup-last-auto-at" class="date-input" readonly>
                </div>
                <div class="form-group backup-toggle-field">
                    <label class="backup-toggle">
                        <input type="checkbox" id="backup-auto-enabled">
                        <span>Backup automático activado</span>
                    </label>
                </div>
            </div>
            <div class="sale-cancel-actions backup-actions">
                <button type="button" class="btn btn-primary" id="btn-backup-now"><i
                        class="fa-solid fa-floppy-disk"></i> Hacer backup ahora</button>
                <button type="button" class="btn btn-secondary" id="btn-refresh-backups"><i
                        class="fa-solid fa-rotate"></i> Actualizar lista</button>
            </div>
            <div class="settings-status" id="backup-status" aria-live="polite"></div>
        </div>
        <div class="table-container backup-table-container">
            <table class="data-table backup-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Carpeta</th>
                        <th>Tamaño</th>
                        <th>Tipo</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="backups-tbody"></tbody>
            </table>
        </div>
    </div>
    <div class="detail-card settings-card electron-only">
        <div class="settings-header">
            <div>
                <h3>Portabilidad de datos</h3>
                <p>Exporta toda la información (base de datos, imágenes de evidencia y comprobantes) en
                    un archivo portable para moverlo a otra computadora, o importa un archivo
                    previamente exportado.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-export-data">
                    <i class="fa-solid fa-file-export"></i> Exportar datos (.zip)
                </button>
                <button type="button" class="btn btn-secondary" id="btn-import-data">
                    <i class="fa-solid fa-file-import"></i> Importar datos (.zip)
                </button>
            </div>
            <div class="settings-status" id="portability-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card electron-only">
        <div class="settings-header">
            <div>
                <h3>Limpieza total de datos</h3>
                <p>Elimina toda la información de ventas y órdenes. Esta acción no se puede deshacer.
                </p>
            </div>
        </div>
        <div class="settings-warning">
            <i class="fa-solid fa-circle-exclamation"></i>
            <div>
                <strong>Acción destructiva</strong>
                <p>Borra ventas, conceptos, órdenes, abonos, evidencia y archivos generados
                    relacionados.</p>
            </div>
        </div>
        <p class="settings-meta" id="settings-meta">Cargando estado actual...</p>
        <div class="form-group settings-confirm-group">
            <label>Escribe <code>BORRAR TODO</code> para habilitar la limpieza</label>
            <input type="text" id="settings-clear-confirm" class="date-input" placeholder="BORRAR TODO">
        </div>
        <div class="sale-cancel-actions">
            <button type="button" class="btn btn-danger" id="btn-clear-sales-orders" disabled><i
                    class="fa-solid fa-broom"></i> Limpiar ventas y órdenes</button>
            <button type="button" class="btn btn-secondary" id="btn-refresh-settings-status"><i
                    class="fa-solid fa-rotate"></i> Actualizar estado</button>
        </div>
        <div class="settings-status" id="settings-status" aria-live="polite"></div>
    </div>
</div>
````

## File: src/renderer/css/evidence.dark.css
````css
:root {
⋮----
html {
⋮----
body {
⋮----
.pill {
⋮----
.pill-muted {
⋮----
.photo-card-top {
⋮----
.preview-wrap {
⋮----
.photo-actions {
⋮----
.photo-card.uploaded {
⋮----
.photo-card.uploaded .photo-card-top {
⋮----
.photo-card.uploaded .photo-order,
⋮----
.photo-card.uploaded .preview-wrap {
⋮----
.photo-card.uploaded .preview-placeholder {
⋮----
.photo-card.uploaded .photo-actions {
⋮----
.photo-card.uploaded .file-button,
⋮----
.photo-card.uploading {
⋮----
.photo-card.uploading .photo-status {
⋮----
.photo-card.focus-next {
⋮----
.photo-card.focus-next .photo-status {
⋮----
.photo-card.focus-next .file-button {
⋮----
.error-state {
````

## File: src/renderer/js/sales.js
````javascript
getSaleSubtotal()
⋮----
getSaleDiscount()
⋮----
getSaleTotal()
⋮----
resetSaleForm()
⋮----
updateSalePaymentFields()
⋮----
addSaleCartItem()
⋮----
removeSaleCartItem(index)
⋮----
renderSaleCart()
⋮----
async loadSales()
⋮----
async completeSale()
⋮----
async loadSaleDetail(id)
⋮----
renderSaleDetail()
⋮----
async generateSaleTicket()
⋮----
async openSaleWhatsApp()
⋮----
async cancelCurrentSale()
⋮----
isSaleCancelModalOpen()
⋮----
showSaleCancelPanel()
⋮----
hideSaleCancelPanel()
⋮----
async confirmCancelCurrentSale()
⋮----
scheduleSalesSearch(delay = 250)
⋮----
showSaleNoteEditBox()
⋮----
hideSaleNoteEditBox()
⋮----
async saveSaleNoteUpdate()
````

## File: package.json
````json
{
  "name": "flashfix-toolkit",
  "version": "1.0.0",
  "description": "",
  "main": "src/main/main.js",
  "scripts": {
    "start": "set \"ELECTRON_RUN_AS_NODE=\" && electron .",
    "postinstall": "npm rebuild better-sqlite3 --runtime=electron --target=41.6.1 --dist-url=https://electronjs.org/headers",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "adm-zip": "^0.5.18",
    "better-sqlite3": "^12.10.0",
    "dayjs": "^1.11.21",
    "electron": "41.6.1",
    "express": "^5.2.1",
    "image-size": "^2.0.2",
    "multer": "^2.1.1",
    "nanoid": "^5.1.11",
    "pdfkit": "^0.18.0",
    "qrcode": "^1.5.4",
    "ws": "^8.21.0"
  }
}
````

## File: src/client-http/js/settings.js
````javascript
normalizeThemeMode(mode)
⋮----
getStoredThemeMode()
⋮----
getEffectiveThemeMode(mode)
⋮----
setupSystemThemeListener()
⋮----
const handleChange = () =>
⋮----
applyThemeMode(mode, options =
⋮----
async loadAppSettings()
⋮----
applyBusinessName(name)
⋮----
async loadSettings()
⋮----
async loadAppModeSettings()
⋮----
renderSettingsAppModeStatus(message, variant = 'default')
⋮----
async saveAppModeSettings()
⋮----
renderSettingsBusinessStatus(message, variant = 'default')
⋮----
renderSettingsThemeStatus(message, variant = 'default')
⋮----
renderSettingsInventoryServerStatus(message, variant = 'default')
⋮----
async saveBusinessName()
⋮----
async saveThemeMode()
⋮----
async saveInventoryServerSettings()
⋮----
updateSettingsClearButtonState()
⋮----
renderSettingsStatus(message, variant = 'default')
⋮----
async clearSalesAndOrdersData()
⋮----
renderSettingsAppServerStatus(message, variant = 'default')
⋮----
async loadAppServerStatus()
⋮----
async startAppServer()
⋮----
async stopAppServer()
⋮----
async saveAppServerSettings()
````

## File: src/client-http/index.html
````html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FlashFix Toolkit — Web</title>
    <meta name="description" content="Cliente web de FlashFix Toolkit. Accede a órdenes, ventas e inventario desde cualquier dispositivo en tu red local.">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="css/styles.css">
    <link rel="stylesheet" href="css/styles.dark.css" id="theme-stylesheet" disabled>
    <link rel="stylesheet" href="css/theme.purple-lowspec.css" id="lowspec-theme-stylesheet" disabled>
</head>
<body>
    <div id="ws-status-bar" class="ws-status-bar" aria-live="polite">
        <i class="fa-solid fa-circle-exclamation"></i>
        <span id="ws-status-text">Conectando con el servidor...</span>
    </div>
    <div class="app-container">
        <aside class="sidebar">
            <div class="sidebar-header">
                <div class="sidebar-brand">
                    <div class="brand-icon-wrapper">
                        <i class="fa-solid fa-screwdriver-wrench"></i>
                    </div>
                    <h2 id="sidebar-business-name">FlashFix</h2>
                </div>
            </div>
            <nav class="sidebar-nav">
                <a href="#" class="nav-item active" data-view="overview">
                    <i class="fa-solid fa-gauge-high"></i>
                    <span>Visión General</span>
                </a>
                <a href="#" class="nav-item" data-view="dashboard">
                    <i class="fa-solid fa-chart-pie"></i>
                    <span>Ordenes</span>
                </a>
                <a href="#" class="nav-item" data-view="sales">
                    <i class="fa-solid fa-cart-shopping"></i>
                    <span>Ventas</span>
                </a>
                <a href="#" class="nav-item" data-view="inventory">
                    <i class="fa-solid fa-boxes-stacked"></i>
                    <span>Inventario</span>
                </a>
                <a href="#" class="nav-item" data-view="order-form">
                    <i class="fa-solid fa-plus-circle"></i>
                    <span>Nueva Orden</span>
                </a>
                <a href="#" class="nav-item" data-view="sale-form">
                    <i class="fa-solid fa-circle-plus"></i>
                    <span>Nueva Venta</span>
                </a>
                <div class="nav-dropdown" id="nav-dropdown-otros">
                    <a href="#" class="nav-item" id="btn-toggle-otros">
                        <i class="fa-solid fa-ellipsis"></i>
                        <span>Otros</span>
                        <i class="fa-solid fa-chevron-down dropdown-arrow"></i>
                    </a>
                    <div class="dropdown-submenu" id="otros-submenu">
                        <a href="#" class="nav-item" data-view="reports">
                            <i class="fa-solid fa-chart-line"></i>
                            <span>Reportes</span>
                        </a>
                    </div>
                </div>
                <a href="#" class="nav-item" data-view="settings">
                    <i class="fa-solid fa-gear"></i>
                    <span>Configuraciones</span>
                </a>
            </nav>
            <div class="sidebar-web-badge">
                <i class="fa-solid fa-globe"></i>
                <span>Cliente Web</span>
            </div>
        </aside>
        <main class="main-content">
            <header class="topbar">
                <div class="topbar-left">
                    <button type="button" id="sidebar-toggle" class="sidebar-toggle" aria-label="Contraer menú" title="Contraer menú" aria-expanded="true">
                        <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    <h1 id="page-title">Visión General</h1>
                </div>
                <div class="topbar-actions">
                    <span id="clock">--:--</span>
                </div>
            </header>
            <div class="view-container" id="views-container">
            </div>
        </main>
    </div>
    <div class="evidence-viewer" id="evidence-viewer" hidden>
        <div class="evidence-viewer-backdrop" data-close-evidence-viewer></div>
        <div class="evidence-viewer-dialog" role="dialog" aria-modal="true" aria-label="Visor de evidencia">
            <div class="evidence-viewer-header">
                <div class="evidence-viewer-title-wrap">
                    <p class="evidence-viewer-eyebrow">Galería de evidencia</p>
                    <h3 id="evidence-viewer-title">Foto</h3>
                    <p class="evidence-viewer-caption" id="evidence-viewer-caption"></p>
                </div>
                <div class="evidence-viewer-header-actions">
                    <span class="evidence-viewer-counter" id="evidence-viewer-counter">1 / 1</span>
                    <button type="button" class="btn btn-icon btn-secondary evidence-viewer-close"
                        id="btn-evidence-viewer-close" data-close-evidence-viewer aria-label="Cerrar visor">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
            <div class="evidence-viewer-stage" id="evidence-viewer-stage">
                <button type="button" class="btn btn-icon btn-secondary evidence-viewer-nav evidence-viewer-nav--prev"
                    id="btn-evidence-viewer-prev" aria-label="Foto anterior">
                    <i class="fa-solid fa-chevron-left"></i>
                </button>
                <div class="evidence-viewer-media">
                    <img id="evidence-viewer-image" alt="Vista completa de la evidencia">
                </div>
                <button type="button" class="btn btn-icon btn-secondary evidence-viewer-nav evidence-viewer-nav--next"
                    id="btn-evidence-viewer-next" aria-label="Foto siguiente">
                    <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        </div>
    </div>
    <div class="sale-cancel-modal" id="product-web-qr-modal" hidden>
        <div class="sale-cancel-backdrop" id="btn-close-product-qr-modal-backdrop"></div>
        <div class="sale-cancel-dialog" role="dialog" aria-modal="true" style="width: min(420px, 100%);">
            <div class="sale-cancel-header">
                <div>
                    <p class="sale-cancel-eyebrow">Acceso Móvil / Web</p>
                    <h3 id="product-qr-modal-title">Código QR del Producto</h3>
                    <p class="sale-cancel-help">Escanea este código con tu celular para ver este producto en la web local.</p>
                </div>
                <button type="button" class="btn btn-icon btn-secondary sale-cancel-close"
                    id="btn-close-product-qr-modal-x" aria-label="Cerrar">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="sale-cancel-body" style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin: 15px 0;">
                <div id="product-web-qr-container" class="qr-scanner-card">
                    <div class="qr-corner qr-corner-tl"></div>
                    <div class="qr-corner qr-corner-tr"></div>
                    <div class="qr-corner qr-corner-bl"></div>
                    <div class="qr-corner qr-corner-br"></div>
                    <img id="product-web-qr-image" style="max-width: calc(100% - 16px); max-height: calc(100% - 16px); display: block; border-radius: 8px;" alt="QR del producto">
                </div>
                <div style="text-align: center; width: 100%;">
                    <p class="date-meta" id="product-web-qr-code-text" style="font-weight: 700; font-size: 1.1rem; color: var(--primary-color); margin-bottom: 4px;">P-0001</p>
                    <p class="date-meta" id="product-web-qr-name-text" style="font-size: 0.95rem; margin-bottom: 8px;">Producto</p>
                    <a id="product-web-qr-url" href="#" target="_blank" style="color: var(--primary-color); font-size: 0.85rem; word-break: break-all; text-decoration: underline;">http://--</a>
                </div>
                <div id="product-web-qr-status-warning" class="dev-warning" style="display: none; width: 100%; text-align: center;"></div>
            </div>
            <div class="sale-cancel-actions" style="display: flex; gap: 10px;">
                <button type="button" class="btn btn-secondary btn-block" id="btn-close-product-qr-modal" style="flex: 1;">
                    <i class="fa-solid fa-circle-check"></i> Listo
                </button>
            </div>
        </div>
    </div>
    <div class="sale-cancel-modal" id="sale-cancel-modal" hidden>
        <div class="sale-cancel-backdrop" data-close-sale-cancel-modal></div>
        <div class="sale-cancel-dialog" role="dialog" aria-modal="true" aria-labelledby="sale-cancel-title">
            <div class="sale-cancel-header">
                <div>
                    <p class="sale-cancel-eyebrow">Cancelar venta</p>
                    <h3 id="sale-cancel-title">Motivo de cancelación</h3>
                    <p class="sale-cancel-help">La venta no se borrará del historial. Escribe un motivo antes de confirmar.</p>
                </div>
                <button type="button" class="btn btn-icon btn-secondary sale-cancel-close" id="btn-dismiss-cancel-sale"
                    aria-label="Cerrar cancelación">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="sale-cancel-body">
                <div class="form-group">
                    <label>Motivo de cancelación</label>
                    <textarea id="sale-cancel-reason-input" rows="4" placeholder="Ej. Cliente se arrepintió"></textarea>
                </div>
            </div>
            <div class="sale-cancel-actions">
                <button type="button" class="btn btn-danger" id="btn-confirm-cancel-sale">
                    <i class="fa-solid fa-ban"></i> Confirmar cancelación
                </button>
                <button type="button" class="btn btn-secondary" id="btn-dismiss-cancel-sale-bottom">
                    <i class="fa-solid fa-xmark"></i> Volver
                </button>
            </div>
        </div>
    </div>
    <script type="module" src="js/api.js"></script>
    <script type="module" src="js/app.js"></script>
</body>
</html>
````

## File: src/main/backup.service.js
````javascript
function ensureDir(dir)
⋮----
function normalizePath(value)
⋮----
function isPathInside(parentDir, childDir)
⋮----
function getDataPath()
⋮----
function getUserDataRoot()
⋮----
function getDefaultBackupRoot()
⋮----
function getEffectiveBackupRoot(settings = getBackupSettings())
⋮----
function normalizeMaxBackups(value)
⋮----
function formatBackupFolderTimestamp(date = new Date())
⋮----
function formatHumanDate(value)
⋮----
function formatBytes(bytes = 0)
⋮----
async function getDirectorySize(dir)
⋮----
async function copyEntry(sourcePath, destinationPath)
⋮----
async function copyFolderContents(sourceDataPath, destinationPath, options =
⋮----
async function readBackupManifest(backupDir)
⋮----
async function writeBackupManifest(backupDir, manifest)
⋮----
function safeBackupDirPath(backupRoot, backupId)
⋮----
async function buildBackupRecord(backupRoot, backupId)
⋮----
async function performBackupSnapshot(
⋮----
function runExclusive(task)
⋮----
function getBackupSettings()
⋮----
function updateBackupSettings(updates =
⋮----
async function listBackups()
⋮----
async function deleteBackup(backupId)
⋮----
async function pruneOldBackups(maxBackups = DEFAULT_MAX_BACKUPS)
⋮----
async function createBackup(options =
⋮----
function shouldSkipAutoBackup(settings)
⋮----
async function maybeRunStartupBackup()
⋮----
async function runAutomaticBackup(reason = 'shutdown')
⋮----
async function restoreBackup(backupId)
⋮----
const restoreDirectory = async (targetDir, sourceDir) =>
⋮----
async function exportDataToZip(destinationFilePath)
⋮----
async function importDataFromZip(zipFilePath)
````

## File: src/main/evidence-photo.service.js
````javascript
function slugify(value)
⋮----
function getPhotoTypeDefinitions(deviceType)
⋮----
function getPhotoDefinitionByType(deviceType, photoType)
⋮----
function getAllowedPhotoTypes(deviceType)
⋮----
function getRequiredPhotosWithStatus(deviceType, uploadedTypes = [])
⋮----
function ensureBufferIsImage(file)
⋮----
// Some phone formats (for example HEIC) may not be decoded by image-size
// even though the browser uploaded a valid image file.
⋮----
function mimeToExtension(mimeType, originalName)
⋮----
function getUniqueFileName(targetDir, baseName, extension)
⋮----
function getOrderEvidencePhotos(orderId)
⋮----
function getEvidencePhotoById(photoId)
⋮----
function getSessionEvidencePhotos(orderId, sessionId)
⋮----
function getUploadedTypesForSession(orderId, sessionId)
⋮----
function getUploadedTypesForOrder(orderId)
⋮----
function saveEvidencePhoto(
⋮----
function deleteEvidencePhoto(photoId)
⋮----
function buildPhotoRowsWithAbsolutePath(rows)
````

## File: src/main/stats.service.js
````javascript
function normalizeMoney(value)
⋮----
async function getDashboardStats()
````

## File: src/renderer/js/evidence.js
````javascript
const onThemeChange = ()
⋮----
function getQueryParam(name)
⋮----
function normalizeThemeMode(value)
⋮----
function getEffectiveTheme(mode)
⋮----
function applyTheme(mode)
⋮----
function setStatus(message, variant = 'default')
⋮----
function formatExpiry(dateIso)
⋮----
function releasePreviewUrl(card)
⋮----
function setSessionPill(session)
⋮----
function renderOrder(meta)
⋮----
function updateCardState(card, uploaded, remotePhoto = null)
⋮----
function setCardBusy(card, busy)
⋮----
function clearPreview(card)
⋮----
async function deleteUploadedPhoto(card)
⋮----
function setPreview(card, file)
⋮----
function getNextPendingCard(photoType)
⋮----
function focusNextPendingCard(photoType)
⋮----
async function uploadCard(card)
⋮----
function buildCards(requiredPhotos, uploadedTypes)
⋮----
function renderGallery(photos)
⋮----
function renderMeta(meta)
⋮----
async function loadMeta(isRefresh = false)
⋮----
function setup()
````

## File: README.md
````markdown
<div align="center">

![FlashFix Toolkit Banner](./flashfix_banner.png)

# FlashFix Toolkit · ReparaCell Manager

**Gestión profesional para talleres de reparación de dispositivos móviles**

[![Electron](https://img.shields.io/badge/Electron-41.6.1-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://electronjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-v16%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://github.com/WiseLibs/better-sqlite3)
[![Express](https://img.shields.io/badge/Express-v5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![License](https://img.shields.io/badge/Licencia-ISC-blue?style=for-the-badge)](./LICENSE)
[![Version](https://img.shields.io/badge/Versión-1.0.0-6366f1?style=for-the-badge)](#)

</div>

---

## ¿Qué es FlashFix Toolkit?

**FlashFix Toolkit** es una aplicación de escritorio integral para la administración, control y diagnóstico de talleres de reparación de celulares, tablets y laptops. Funciona **100% offline** y sin suscripciones: todos los datos se almacenan localmente en una base de datos SQLite embebida.

> 💡 Diseñada para técnicos que necesitan rapidez, confiabilidad y una interfaz que no estorbe el flujo de trabajo.

---

## ✨ Módulos del Sistema

| Módulo | Descripción | Ícono |
|---|---|---|
| **Visión General** | Dashboard con KPIs financieros, gráficas interactivas y alertas tempranas | 📊 |
| **Órdenes de Servicio** | Registro completo por folio, ciclo de vida y control de pagos | 🔧 |
| **Ventas de Mostrador** | Punto de venta con soporte de múltiples métodos de pago y descuentos | 💰 |
| **Evidencias Fotográficas** | Captura inalámbrica desde tu teléfono vía código QR, en tiempo real | 📲 |
| **WhatsApp & PDF** | Envío de estatus automático y generación de tickets profesionales | 📨 |
| **Configuraciones** | Temas claro/oscuro, copias de seguridad automáticas y ajustes generales | ⚙️ |

---

## 🔍 Características por Módulo

<details>
<summary><strong>📊 Visión General (Dashboard Analítico)</strong></summary>

- **KPIs en tiempo real**: Caja total del día, Saldo por cobrar, Equipos en taller y Garantías activas.
- **Gráfica de rendimiento diario**: Ingresos vs. equipos ingresados/entregados (bar + line chart SVG).
- **Distribución de caja**: Desglose de métodos de pago (Efectivo, Tarjeta, Transferencia, Mixto).
- **Alertas operativas**: Tablas con garantías próximas a vencer y equipos listos para entregar.
- **Tops**: Marcas, modelos y tipos de falla más frecuentes del período.

</details>

<details>
<summary><strong>🔧 Control de Órdenes</strong></summary>

- Registro por folio único auto-generado, marca, modelo, IMEI/Serie y falla reportada.
- Control financiero: costo total, abono inicial, abonos adicionales y saldo restante.
- **Ciclo de vida** con 7 estados: `Recibido → En revisión → En reparación → Listo → Entregado → Garantía → Cancelado`.
- Historial completo: papelera, archivado y recuperación de registros.
- Historial de pagos con edición inline y registro de método de cobro.

</details>

<details>
<summary><strong>💰 Caja de Ventas (POS)</strong></summary>

- Registro de productos y servicios complementarios (micas, accesorios, express).
- Soporte para descuento global y cálculo de cambio automático.
- Múltiples métodos de pago y posibilidad de pagos mixtos.
- Impresión de ticket en PDF con diseño de recibo profesional.

</details>

<details>
<summary><strong>📲 Servidor de Evidencias (QR Sync)</strong></summary>

- La app levanta un servidor Express local en el puerto `3850`.
- Genera un código QR dinámico con token de sesión temporal.
- El técnico escanea el QR con su celular y toma fotos con la cámara nativa del navegador.
- Las fotos se sincronizan al instante en la pantalla de escritorio (sin cables ni correos).
- Las imágenes se guardan en disco y se vinculan a la orden de servicio correspondiente.

</details>

<details>
<summary><strong>🛡️ Backups y Temas</strong></summary>

- Backup automático al iniciar y cerrar la aplicación en formato `.zip`.
- Ruta de backup configurable y límite de almacenamiento con autolimpieza de copias antiguas.
- **Tres temas**: Modo Claro, Modo Oscuro (neón futurista) y Sincronizar con el Sistema.

</details>

---

## 🖥️ Consola de Comandos (Web Dashboard)

FlashFix incluye una **Consola Web del Servidor** que permite administrar y monitorear la aplicación de forma remota, ideal para entornos de servidor en segundo plano (headless, Linux 24/7, PM2, etc.).

Para acceder, abre tu navegador web en la misma red local e ingresa a `http://localhost:3861/console.html` (cambiando `localhost` por tu IP local si estás en otra PC). Ahí verás los logs en tiempo real y podrás ingresar estos comandos:

- `status` : Muestra el uptime y la memoria en uso.
- `clients`: Muestra cuántas personas tienen la aplicación web abierta.
- `ping`   : Responde con *pong* para probar latencia.
- `backup` : Obliga a crear un respaldo en ese mismo instante.
- `clear`  : Limpia la pantalla de la consola.
- `mode <nuevo_modo>`: Cambia el modo de arranque de la aplicación y la reinicia. Los modos disponibles son:
  - `mode full`: Interfaz completa con servidor y base de datos local.
  - `mode server-only`: Se ejecuta sin ventana (headless), levantando servidor web y base de datos.
  - `mode client-only <url>`: Solo inicia la interfaz gráfica conectada a un servidor remoto, sin base local. (Ej: `mode client-only http://192.168.1.100:3861`)
- `exit` o `quit`: Apaga el servidor de forma segura.

---

## 🏗️ Arquitectura del Sistema

![Diagrama de Arquitectura](./docs/architecture_diagram.png)

La aplicación sigue una arquitectura en capas basada en **Servicios de Dominio** y un **Enrutador IPC centralizado**, separando la capa de presentación del proceso de sistema.

```
┌──────────────────────────────────────────────────────────────┐
│                     RENDERER PROCESS                         │
│        HTML5  ·  Vanilla JS Modular  ·  CSS3 Temático        │
└───────────────────────────┬──────────────────────────────────┘
                            │  contextBridge / ipcRenderer
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                   MAIN PROCESS  (Node.js)                    │
│          main.js  ──►  ipc.handlers.js  (IPC Router)         │
└──────┬─────────────────────┬────────────────────┬───────────┘
       │                     │                    │
       ▼                     ▼                    ▼
┌─────────────┐    ┌──────────────────┐   ┌───────────────────┐
│  SERVICIOS  │    │  BASE DE DATOS   │   │  SERVIDOR LOCAL   │
│ orders      │    │  SQLite          │   │  Express :3850    │
│ sales       │    │  better-sqlite3  │   │  Multer Upload    │
│ stats       │    │  Portable /data/ │   │  QR + Token Auth  │
│ backup      │    └──────────────────┘   └───────────────────┘
│ pdf · qr   │
└─────────────┘
```

### 📡 Flujo de Captura de Evidencias (QR Sync)

![QR Sync Flow](./docs/qr_sync_flow.png)

```mermaid
sequenceDiagram
    autonumber
    Técnico->>App Escritorio: Iniciar captura de evidencia
    App Escritorio->>Express Server: Abrir sesión con token temporal
    Express Server->>App Escritorio: Devolver URL de red local
    App Escritorio->>Pantalla: Mostrar código QR animado
    Técnico->>Teléfono: Escanear QR con cámara
    Teléfono->>Express Server: Cargar portal web de carga
    Técnico->>Teléfono: Capturar fotos (cámara nativa)
    Teléfono->>Express Server: POST multipart/form-data (Multer)
    Express Server->>Disco: Guardar imágenes + Actualizar SQLite
    Express Server->>App Escritorio: Notificar nueva foto (polling)
    App Escritorio->>Pantalla: Mostrar imágenes en tiempo real
```

---

## 📦 Stack Tecnológico

![Tech Stack](./docs/tech_stack.png)

| Tecnología | Versión | Rol en la App |
|---|---|---|
| [**Electron**](https://electronjs.org) | 41.6.1 | Runtime de escritorio multiplataforma |
| [**better-sqlite3**](https://github.com/WiseLibs/better-sqlite3) | ^12.10.0 | Base de datos local embebida, portable |
| [**Express**](https://expressjs.com) | ^5.2.1 | Servidor HTTP interno para carga de fotos |
| [**Multer**](https://github.com/expressjs/multer) | ^2.1.1 | Middleware para subida de archivos multipart |
| [**pdfkit**](http://pdfkit.org) | ^0.18.0 | Generación de tickets y recibos en PDF |
| [**qrcode**](https://github.com/soldair/node-qrcode) | ^1.5.4 | Generador de QR dinámicos en buffer |
| [**dayjs**](https://day.js.org) | ^1.11.21 | Manipulación y formato de fechas |
| [**nanoid**](https://github.com/ai/nanoid) | ^5.1.11 | Generación de tokens únicos de sesión |

---

## 🚀 Instalación y Desarrollo

### Requisitos Previos

```
Node.js  ≥ v16.0.0
npm      ≥ v8.0.0
```

### Pasos de Instalación

```bash
# 1. Clona el repositorio
git clone <url-del-repositorio>
cd flashfix-toolkit

# 2. Instala las dependencias
npm install

# 3. Recompila la base de datos nativa para Electron
#    (necesario solo la primera vez o al cambiar versión de Electron)
npm run postinstall
```

### Ejecutar en Desarrollo

```bash
npm start
```

> La aplicación se abrirá con las herramientas de desarrollo (`DevTools`) habilitadas. Puedes recargar la interfaz en cualquier momento con `Ctrl + R`.

### Estructura de Archivos

```
flashfix-toolkit/
├── src/
│   ├── main/
│   │   ├── main.js                  # Punto de entrada de Electron
│   │   ├── ipc.handlers.js          # Enrutador centralizado de IPC
│   │   ├── orders.service.js        # Lógica de órdenes de servicio
│   │   ├── sales.service.js         # Lógica de ventas
│   │   ├── stats.service.js         # Consultas del dashboard
│   │   ├── backup.service.js        # Copias de seguridad ZIP
│   │   ├── evidence-server.service.js # Servidor Express + QR
│   │   ├── pdf.service.js           # Generación de PDFs
│   │   └── qr.service.js            # Generación de códigos QR
│   └── renderer/
│       ├── index.html               # Shell principal de la app
│       ├── js/                      # Módulos JS del frontend
│       └── css/
│           ├── styles.css           # Tema claro
│           └── styles.dark.css      # Tema oscuro
├── data/                            # Base de datos SQLite (portable)
├── backups/                         # Copias de seguridad ZIP
├── docs/                            # Recursos gráficos de documentación
└── package.json
```

---

<div align="center">

**Hecho con ❤️ para talleres de reparación que merecen herramientas profesionales**

</div>
````

## File: src/main/app-server.service.js
````javascript
function getLocalIPv4()
⋮----
function buildBaseUrl(port)
⋮----
function broadcast(event, data)
⋮----
function wrap(fn)
⋮----
async function startAppServer(options =
⋮----
const attemptListen = (portToUse) =>
⋮----
function stopAppServer()
⋮----
function getAppServerStatus()
````

## File: src/main/evidence-server.service.js
````javascript
function getRendererDir()
⋮----
function getEvidencePagePath()
⋮----
function getLocalIPv4()
⋮----
function buildBaseUrl(port)
⋮----
function buildCaptureUrl(folio, token, port = serverPort)
⋮----
function buildPhotoUrl(folio, photoId, token, port = serverPort)
⋮----
async function renderQrDataUrl(url)
⋮----
function getOrderOrThrow(folio)
⋮----
function buildCaptureSnapshot(order, session, options =
⋮----
function getCaptureQrUrl(order, token)
⋮----
async function createCaptureSession(order)
⋮----
function buildNetworkWarning()
⋮----
function getSessionStatusForOrder(orderId)
⋮----
async function startEvidenceServer(options =
⋮----
const attemptListen = (portToUse) =>
⋮----
function stopEvidenceServer()
⋮----
async function startCaptureForOrder(orderId)
⋮----
function getCaptureSnapshotForOrder(orderId)
⋮----
async function getCaptureInfoForOrder(orderId)
⋮----
async function openCaptureSession(orderId)
````

## File: src/main/pdf.service.js
````javascript
function getWarrantyTermsText(order)
⋮----
function getWorkDoneText(order)
⋮----
async function generatePdf(order)
````

## File: src/renderer/css/evidence.css
````css
:root {
⋮----
* {
⋮----
html {
⋮----
body {
⋮----
button,
⋮----
.capture-shell {
⋮----
.hero-card,
⋮----
.hero-card {
⋮----
.eyebrow {
⋮----
.hero-card h1 {
⋮----
.hero-copy {
⋮----
.hero-badges {
⋮----
.pill {
⋮----
.pill::before {
⋮----
.pill-muted {
⋮----
.info-grid {
⋮----
.info-card {
⋮----
.info-label {
⋮----
.info-card strong {
⋮----
.status-card {
⋮----
#status-message {
⋮----
.secondary-button,
⋮----
.secondary-button {
⋮----
.secondary-button::before {
⋮----
.secondary-button:hover,
⋮----
.notice-card {
⋮----
.notice-card ul {
⋮----
.notice-card li {
⋮----
.notice-card li + li {
⋮----
.notice-card li::before {
⋮----
.uploads-card {
⋮----
.uploads-header {
⋮----
.uploads-header h2 {
⋮----
.uploads-header p {
⋮----
.required-list {
⋮----
.photo-card {
⋮----
.photo-card-top {
⋮----
.photo-card-top > div {
⋮----
.photo-order {
⋮----
.photo-title {
⋮----
.photo-status {
⋮----
.photo-status::before {
⋮----
.preview-wrap {
⋮----
.preview-wrap img,
⋮----
.preview-wrap img {
⋮----
.preview-placeholder {
⋮----
.photo-actions {
⋮----
.file-button,
⋮----
.file-button {
⋮----
.file-button input {
⋮----
.file-button-text::before {
⋮----
.clear-button {
⋮----
.photo-note {
⋮----
.photo-card.uploaded {
⋮----
.photo-card.uploaded .photo-card-top {
⋮----
.photo-card.uploaded .photo-order,
⋮----
.photo-card.uploaded .preview-wrap {
⋮----
.photo-card.uploaded .preview-placeholder {
⋮----
.photo-card.uploaded .photo-actions {
⋮----
.photo-card.uploaded .file-button,
⋮----
.photo-card.uploading {
⋮----
.photo-card.uploading .photo-status {
⋮----
.photo-card.focus-next {
⋮----
.photo-card.focus-next .photo-status {
⋮----
.photo-card.focus-next .file-button {
⋮----
.photo-card.has-preview .preview-image,
⋮----
.photo-card.has-preview .preview-placeholder,
⋮----
.error-state {
⋮----
.muted {
````

## File: src/renderer/evidence.html
````html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Captura de Evidencia - ReparaCell Cabada</title>
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='4' fill='%23111827'/%3E%3Cpath d='M5 8h6M8 5v6' stroke='%23ffffff' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/css/evidence.css">
    <link rel="stylesheet" href="/css/evidence.dark.css" id="theme-stylesheet" disabled>
</head>
<body>
    <main class="capture-shell">
        <section class="hero-card">
            <p class="eyebrow">ReparaCell Cabada</p>
            <h1>Captura de evidencia</h1>
            <p class="hero-copy">Escanea desde el celular del técnico, toma las fotos y súbelas a la orden sin volver a escribir el folio.</p>
            <div class="hero-badges">
                <span class="pill" id="session-pill">Validando sesión...</span>
                <span class="pill pill-muted" id="session-expiry">--</span>
            </div>
        </section>
        <section class="info-grid">
            <article class="info-card">
                <span class="info-label">Folio</span>
                <strong id="folio-value">--</strong>
            </article>
            <article class="info-card">
                <span class="info-label">Cliente</span>
                <strong id="customer-value">--</strong>
            </article>
            <article class="info-card">
                <span class="info-label">Equipo</span>
                <strong id="device-value">--</strong>
            </article>
            <article class="info-card">
                <span class="info-label">Tipo</span>
                <strong id="type-value">--</strong>
            </article>
        </section>
        <section class="notice-card">
            <h2>Antes de subir fotos</h2>
            <ul>
                <li>El celular y la PC deben estar en la misma red WiFi.</li>
                <li>Si la página no abre, revisa la IP local o el Firewall de Windows.</li>
                <li>Este flujo usa solo las fotos mínimas indispensables para pruebas rápidas.</li>
            </ul>
        </section>
        <section class="status-card">
            <div>
                <h2>Estado</h2>
                <p id="status-message">Cargando datos...</p>
            </div>
            <button id="retry-button" class="secondary-button" type="button">Reintentar</button>
        </section>
        <section class="uploads-card">
            <div class="uploads-header">
                <h2>Fotos requeridas</h2>
                <p>Toca una foto, tómala y sigue con la siguiente. Se sube sola.</p>
            </div>
            <div id="required-list" class="required-list"></div>
        </section>
    </main>
    <template id="photo-card-template">
        <article class="photo-card">
            <div class="photo-card-top">
                <div>
                    <p class="photo-order"></p>
                    <h3 class="photo-title"></h3>
                </div>
                <span class="photo-status">Pendiente</span>
            </div>
            <div class="preview-wrap">
                <img class="preview-image" alt="Vista previa">
                <div class="preview-placeholder">Sin foto</div>
            </div>
            <label class="file-button">
                <input type="file" accept="image/*" capture="environment" class="photo-input">
                <span class="file-button-text">Toca para tomar foto</span>
            </label>
            <p class="photo-note">Al elegirla se sube automáticamente.</p>
            <div class="photo-actions">
                <button type="button" class="clear-button">Cambiar</button>
            </div>
        </article>
    </template>
    <script src="/js/evidence.js"></script>
</body>
</html>
````

## File: src/main/sales.service.js
````javascript
function normalizeMoney(value)
⋮----
function normalizeQuantity(value)
⋮----
function formatMoney(value)
⋮----
function getNextSaleFolio(now = dayjs())
⋮----
function normalizeSaleItems(items = [])
⋮----
function getSaleById(id)
⋮----
function listSales(filters =
⋮----
function createSale(saleData =
⋮----
function cancelSale(id, reason)
⋮----
async function generateSaleTicket(sale)
⋮----
function updateSaleNote(id, note)
````

## File: src/main/whatsapp.service.js
````javascript
function generateWhatsAppLink(order, type = "received")
⋮----
// Limpiar: dejar solo números
⋮----
// Si tiene 10 dígitos (formato México clásico), anteponer 52
⋮----
function generateSaleWhatsAppLink(sale)
````

## File: src/renderer/views/settings.html
````html
<div id="view-settings" class="view">
    <div class="detail-header">
        <div>
            <h2 class="sale-register-title"><i class="fa-solid fa-gear"></i> Configuraciones</h2>
            <span class="badge sale-register-badge"><i class="fa-solid fa-triangle-exclamation"></i>
                Producción</span>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Apariencia</h3>
                <p>Elige entre tema claro, oscuro o sigue la preferencia del sistema.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-theme-field">
                <label for="settings-theme-mode">Tema visual</label>
                <select id="settings-theme-mode" class="select-input">
                    <option value="system">Sistema</option>
                    <option value="light">Claro</option>
                    <option value="dark">Oscuro</option>
                    <option value="purple-lowspec">Morado (Bajo recursos)</option>
                </select>
            </div>
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-save-theme-mode"><i
                        class="fa-solid fa-palette"></i> Guardar tema</button>
            </div>
            <div class="settings-status" id="settings-theme-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card electron-only" id="app-mode-card">
        <div class="settings-header">
            <div>
                <h3>Modo de la Aplicación</h3>
                <p>Configura cómo arranca FlashFix en este equipo.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group">
                <label for="settings-electron-mode">Modo de Arranque</label>
                <select id="settings-electron-mode" class="select-input">
                    <option value="full">Completo (DB + Servidor + UI)</option>
                    <option value="server-only">Solo Servidor (Segundo plano, sin UI)</option>
                    <option value="client-only">Solo Cliente (Conecta a servidor remoto)</option>
                </select>
            </div>
            <div class="form-group" id="settings-remote-url-group" style="display: none;">
                <label for="settings-remote-server-url">URL del Servidor Remoto (Ej: http://192.168.1.100:3861)</label>
                <input type="url" id="settings-remote-server-url" class="date-input" placeholder="http://192.168.1.X:3861">
            </div>
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-save-electron-mode">
                    <i class="fa-solid fa-power-off"></i> Guardar y Reiniciar
                </button>
            </div>
            <div class="settings-status" id="settings-electron-mode-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Identidad del negocio</h3>
                <p>Cambia el nombre que aparece en la barra lateral, tickets, PDFs y mensajes.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-business-field">
                <label>Nombre del negocio</label>
                <input type="text" id="settings-business-name" class="date-input"
                    placeholder="ReparaCell Cabada">
            </div>
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-save-business-name"><i
                        class="fa-solid fa-floppy-disk"></i> Guardar nombre</button>
            </div>
            <div class="settings-status" id="settings-business-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Servidor Móvil de Inventario</h3>
                <p>Configura si el servidor de inventario local se iniciará automáticamente al abrir la aplicación.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-business-field" style="display: flex; align-items: center; gap: 10px; margin-bottom: 0;">
                <label class="backup-toggle" style="margin-bottom: 0;">
                    <input type="checkbox" id="settings-inventory-server-autostart">
                    <span>Iniciar servidor automáticamente al arrancar la app</span>
                </label>
            </div>
            <div class="settings-status" id="settings-inventory-server-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3><i class="fa-solid fa-globe" style="color: var(--primary-color);"></i> App HTTP Server (Cliente Web)</h3>
                <p>Permite acceder a la aplicación completa desde cualquier PC o dispositivo en tu red local. El cliente web es una copia funcional de la app con lectura y escritura en tiempo real.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="form-group settings-business-field" style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                <label class="backup-toggle" style="margin-bottom: 0;">
                    <input type="checkbox" id="settings-app-server-autostart">
                    <span>Iniciar App HTTP Server automáticamente al arrancar la app</span>
                </label>
            </div>
            <div id="app-server-status-card" class="payment-form" style="padding: 14px; border-radius: 10px; margin-bottom: 12px; display: none;">
                <div class="sale-totals" style="margin: 0; gap: 8px;">
                    <div>
                        <span>Estado</span>
                        <strong id="app-server-status-badge">–</strong>
                    </div>
                    <div>
                        <span>Dirección</span>
                        <a id="app-server-url-link" href="#" target="_blank" style="font-weight: 700; color: var(--primary-color); word-break: break-all; font-size: 0.9rem;">–</a>
                    </div>
                </div>
            </div>
            <div class="sale-cancel-actions settings-actions" style="display: flex; gap: 10px;">
                <button type="button" class="btn btn-primary" id="btn-start-app-server" style="flex: 1;">
                    <i class="fa-solid fa-play"></i> Iniciar Servidor
                </button>
                <button type="button" class="btn btn-secondary" id="btn-stop-app-server" style="flex: 1;">
                    <i class="fa-solid fa-stop"></i> Detener
                </button>
            </div>
            <div class="settings-status" id="settings-app-server-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card backup-card">
        <div class="settings-header">
            <div>
                <h3>Respaldo de datos</h3>
                <p>Genera copias completas de la base, evidencia y PDFs. Puedes usar una carpeta
                    interna o una ruta personalizada.</p>
            </div>
        </div>
        <div class="settings-section backup-section">
            <div class="form-group backup-destination-field">
                <label>Carpeta de destino</label>
                <div class="backup-path-row">
                    <input type="text" id="backup-destination" class="date-input" readonly>
                    <button type="button" class="btn btn-secondary" id="btn-choose-backup-folder">
                        <i class="fa-solid fa-folder-open"></i> Elegir carpeta
                    </button>
                    <button type="button" class="btn btn-secondary" id="btn-reset-backup-folder">
                        <i class="fa-solid fa-rotate-left"></i> Usar predeterminada
                    </button>
                </div>
                <small class="detail-note-help" id="backup-default-path-note"></small>
            </div>
            <div class="backup-options-grid">
                <div class="form-group">
                    <label for="backup-max-backups">Máximo de backups a conservar</label>
                    <input type="number" id="backup-max-backups" class="date-input" min="1" step="1"
                        value="10">
                </div>
                <div class="form-group">
                    <label for="backup-last-auto-at">Último backup automático</label>
                    <input type="text" id="backup-last-auto-at" class="date-input" readonly>
                </div>
                <div class="form-group backup-toggle-field">
                    <label class="backup-toggle">
                        <input type="checkbox" id="backup-auto-enabled">
                        <span>Backup automático activado</span>
                    </label>
                </div>
            </div>
            <div class="sale-cancel-actions backup-actions">
                <button type="button" class="btn btn-primary" id="btn-backup-now"><i
                        class="fa-solid fa-floppy-disk"></i> Hacer backup ahora</button>
                <button type="button" class="btn btn-secondary" id="btn-refresh-backups"><i
                        class="fa-solid fa-rotate"></i> Actualizar lista</button>
            </div>
            <div class="settings-status" id="backup-status" aria-live="polite"></div>
        </div>
        <div class="table-container backup-table-container">
            <table class="data-table backup-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Carpeta</th>
                        <th>Tamaño</th>
                        <th>Tipo</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="backups-tbody"></tbody>
            </table>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Portabilidad de datos</h3>
                <p>Exporta toda la información (base de datos, imágenes de evidencia y comprobantes) en
                    un archivo portable para moverlo a otra computadora, o importa un archivo
                    previamente exportado.</p>
            </div>
        </div>
        <div class="settings-section">
            <div class="sale-cancel-actions settings-actions">
                <button type="button" class="btn btn-primary" id="btn-export-data">
                    <i class="fa-solid fa-file-export"></i> Exportar datos (.zip)
                </button>
                <button type="button" class="btn btn-secondary" id="btn-import-data">
                    <i class="fa-solid fa-file-import"></i> Importar datos (.zip)
                </button>
            </div>
            <div class="settings-status" id="portability-status" aria-live="polite"></div>
        </div>
    </div>
    <div class="detail-card settings-card">
        <div class="settings-header">
            <div>
                <h3>Limpieza total de datos</h3>
                <p>Elimina toda la información de ventas y órdenes. Esta acción no se puede deshacer.
                </p>
            </div>
        </div>
        <div class="settings-warning">
            <i class="fa-solid fa-circle-exclamation"></i>
            <div>
                <strong>Acción destructiva</strong>
                <p>Borra ventas, conceptos, órdenes, abonos, evidencia y archivos generados
                    relacionados.</p>
            </div>
        </div>
        <p class="settings-meta" id="settings-meta">Cargando estado actual...</p>
        <div class="form-group settings-confirm-group">
            <label>Escribe <code>BORRAR TODO</code> para habilitar la limpieza</label>
            <input type="text" id="settings-clear-confirm" class="date-input" placeholder="BORRAR TODO">
        </div>
        <div class="sale-cancel-actions">
            <button type="button" class="btn btn-danger" id="btn-clear-sales-orders" disabled><i
                    class="fa-solid fa-broom"></i> Limpiar ventas y órdenes</button>
            <button type="button" class="btn btn-secondary" id="btn-refresh-settings-status"><i
                    class="fa-solid fa-rotate"></i> Actualizar estado</button>
        </div>
        <div class="settings-status" id="settings-status" aria-live="polite"></div>
    </div>
</div>
````

## File: src/main/ipc.handlers.js
````javascript
function initIpcHandlers(getMainWindow, mode = 'full')
````

## File: src/renderer/js/inventory.js
````javascript
initInventory()
⋮----
const closeWebQrModal = () =>
⋮----
scheduleInventorySearch(delay = 250)
⋮----
async loadInventory()
⋮----
async saveProduct(event)
⋮----
async loadProductDetail(id)
⋮----
async loadProductMovements(productId)
⋮----
async applyStockAdjustment()
⋮----
editProduct(product)
⋮----
// Asegurar que el campo de Código/SKU esté habilitado para edición
⋮----
newProduct()
⋮----
// Asegurar que el campo de Código/SKU esté habilitado
⋮----
async deleteCurrentProduct()
⋮----
printProductQr()
⋮----
setupSalesAutocomplete()
⋮----
async addProductToSale(productId)
⋮----
async updateInventoryServerStatus()
⋮----
// Actualizar sección del catálogo general
⋮----
resetServerQrSegment()
⋮----
async showProductWebQr(productCode, event)
````

## File: src/renderer/js/settings.js
````javascript
normalizeThemeMode(mode)
⋮----
getStoredThemeMode()
⋮----
getEffectiveThemeMode(mode)
⋮----
setupSystemThemeListener()
⋮----
const handleChange = () =>
⋮----
applyThemeMode(mode, options =
⋮----
async loadAppSettings()
⋮----
applyBusinessName(name)
⋮----
async loadSettings()
⋮----
async loadAppModeSettings()
⋮----
renderSettingsAppModeStatus(message, variant = 'default')
⋮----
async saveAppModeSettings()
⋮----
renderSettingsBusinessStatus(message, variant = 'default')
⋮----
renderSettingsThemeStatus(message, variant = 'default')
⋮----
renderSettingsInventoryServerStatus(message, variant = 'default')
⋮----
async saveBusinessName()
⋮----
async saveThemeMode()
⋮----
async saveInventoryServerSettings()
⋮----
updateSettingsClearButtonState()
⋮----
renderSettingsStatus(message, variant = 'default')
⋮----
async clearSalesAndOrdersData()
⋮----
renderSettingsAppServerStatus(message, variant = 'default')
⋮----
async loadAppServerStatus()
⋮----
async startAppServer()
⋮----
async stopAppServer()
⋮----
async saveAppServerSettings()
````

## File: src/main/settings.service.js
````javascript
function normalizeThemeMode(value)
⋮----
function normalizeBooleanSetting(value, fallback = DEFAULT_BACKUP_AUTO_ENABLED)
⋮----
function normalizePositiveInteger(value, fallback = DEFAULT_BACKUP_MAX)
⋮----
function getSettingValue(key, fallback = '')
⋮----
function setSettingValue(key, value)
⋮----
function getAppSettings()
⋮----
function getBackupSettings()
⋮----
function updateAppSettings(updates =
⋮----
function updateBackupSettings(updates =
````

## File: src/main/database.js
````javascript
function initDatabase(userDataPath)
⋮----
function createTables()
⋮----
function ensureColumn(tableName, columnName, columnDefinition)
⋮----
function getDb()
⋮----
function closeDatabase()
````

## File: src/main/orders.service.js
````javascript
function normalizePhone(value)
⋮----
function normalizeMoney(value)
⋮----
function calculateRemainingBalance(totalCost, paidAmount)
⋮----
function createOrder(orderData)
⋮----
// Fetch default warranty terms if not provided
⋮----
function updateOrder(id, orderData)
⋮----
function getOrderById(id)
⋮----
function getOrderByFolio(folio)
⋮----
function listPaymentsForOrder(orderId)
⋮----
function recalculateOrderPaymentTotals(orderId, now = dayjs().toISOString())
⋮----
function addPayment(orderId, paymentData =
⋮----
function updatePayment(orderId, paymentId, paymentData =
⋮----
function payOffOrder(orderId)
⋮----
function listOrders(filters =
⋮----
function calculateWarrantyStatus(order)
⋮----
function deliverOrder(id)
⋮----
function archiveOrder(id)
⋮----
function trashOrder(id)
⋮----
function restoreOrder(id)
⋮----
function refreshWarrantyForOrder(id)
⋮----
function purgeExpiredTrash()
````

## File: src/renderer/css/styles.dark.css
````css
:root {
⋮----
html,
⋮----
body {
⋮----
.sidebar,
⋮----
.sidebar {
⋮----
.topbar {
⋮----
.sidebar-header,
⋮----
.sidebar-toggle,
⋮----
.sidebar-toggle:hover,
⋮----
.btn-primary,
⋮----
.btn-primary {
⋮----
.btn-primary:hover {
⋮----
.btn-success {
⋮----
.btn-wa {
⋮----
.btn-pdf,
⋮----
.btn-warning {
⋮----
.btn:disabled {
⋮----
.nav-item::before {
⋮----
.nav-item:hover {
⋮----
.nav-item:hover i {
⋮----
.nav-item.active {
⋮----
.nav-item.active i {
⋮----
.nav-item.active::before {
⋮----
.search-input,
⋮----
.select-input {
⋮----
.status-select {
⋮----
.backup-toggle {
⋮----
.backup-toggle:hover {
⋮----
.select-input option,
⋮----
.search-input::placeholder,
⋮----
.search-input:focus,
⋮----
.select-input:focus {
⋮----
.status-select:hover {
⋮----
.status-select:focus {
⋮----
.badge {
⋮----
.badge.status-recibido,
⋮----
.badge.status-en-revisión,
⋮----
.badge.status-en-reparación {
⋮----
.badge.status-listo-para-entregar,
⋮----
.badge.status-cancelado,
⋮----
.badge.warranty-sin,
⋮----
.sale-register-badge,
⋮----
.badge.badge-info {
.badge.badge-warning {
.badge.badge-error {
.badge.badge-success {
⋮----
.settings-warning {
⋮----
.settings-warning i,
⋮----
.settings-confirm-group code {
⋮----
.settings-status.is-info {
⋮----
.settings-status.is-warning,
⋮----
.settings-status.is-success,
⋮----
.settings-status.is-error,
⋮----
.warranty-status-note.is-idle {
⋮----
.data-table th {
⋮----
.data-table tbody td {
⋮----
.data-table tbody tr:hover td {
⋮----
.data-table .btn-sm.btn-secondary {
⋮----
.sale-totals-primary {
⋮----
.sale-totals-primary div:nth-child(3) {
⋮----
.sale-totals div:nth-child(3) strong,
⋮----
.detail-summary-item,
⋮----
.detail-cost-strip {
⋮----
.detail-cost-item {
⋮----
.detail-cost-item .detail-summary-label {
⋮----
.detail-cost-item strong {
⋮----
.detail-cost-item:nth-child(2) strong {
⋮----
.detail-cost-item:nth-child(3) {
⋮----
.detail-cost-item:nth-child(3) strong {
⋮----
.payment-row {
⋮----
.sale-cart-row span,
⋮----
.sale-summary-card strong,
⋮----
.detail-summary-item:hover,
⋮----
.detail-summary-item.location-highlight:hover {
⋮----
.detail-summary-item.location-highlight {
.location-highlight .detail-summary-label {
.location-highlight i {
.location-highlight strong {
⋮----
.detail-header,
⋮----
.detail-card h3,
⋮----
.form-section::before {
⋮----
.table-container {
⋮----
#view-dashboard .search-bar-container #btn-search {
⋮----
#view-dashboard .search-bar-container #btn-search:hover {
⋮----
.evidence-qr-frame,
⋮----
.evidence-qr-placeholder {
⋮----
.evidence-qr-placeholder-card {
⋮----
.evidence-qr-placeholder-mark {
⋮----
.evidence-qr-placeholder p,
⋮----
.evidence-missing-list li {
⋮----
.evidence-missing-list li.is-uploaded {
⋮----
.evidence-missing-list li.is-missing {
⋮----
.evidence-label {
⋮----
.evidence-item {
⋮----
.evidence-item img {
⋮----
.evidence-delete {
⋮----
.evidence-viewer-backdrop,
⋮----
.evidence-viewer-dialog,
⋮----
.evidence-viewer-counter {
⋮----
.dev-debug-card {
⋮----
.dev-debug-grid > div {
⋮----
.photo-card {
⋮----
.photo-card-top {
⋮----
.photo-actions {
⋮----
.photo-card.uploaded {
⋮----
.photo-card.uploaded .photo-card-top {
⋮----
.photo-card.uploaded .photo-order,
⋮----
.photo-card.uploaded .preview-wrap {
⋮----
.photo-card.uploaded .photo-actions {
⋮----
.photo-card.uploaded .file-button,
⋮----
.photo-card.uploading {
⋮----
.photo-card.uploading .photo-status {
⋮----
.photo-card.focus-next {
⋮----
.photo-card.focus-next .photo-status {
⋮----
.photo-card.focus-next .file-button {
⋮----
.photo-note,
⋮----
.kpi-card {
⋮----
#kpi-caja { background-image: radial-gradient(circle at 100% 0%, rgba(59, 130, 246, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
#kpi-saldo { background-image: radial-gradient(circle at 100% 0%, rgba(251, 191, 36, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
#kpi-trabajos { background-image: radial-gradient(circle at 100% 0%, rgba(96, 165, 250, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
#kpi-garantias { background-image: radial-gradient(circle at 100% 0%, rgba(52, 211, 153, 0.07), transparent 65%), linear-gradient(180deg, rgba(32, 36, 45, 0.95) 0%, rgba(24, 27, 34, 0.96) 100%); }
⋮----
.kpi-card:hover {
⋮----
#kpi-caja:hover { box-shadow: 0 12px 36px rgba(37, 99, 235, 0.22); }
#kpi-saldo:hover { box-shadow: 0 12px 36px rgba(251, 191, 36, 0.22); }
#kpi-trabajos:hover { box-shadow: 0 12px 36px rgba(96, 165, 250, 0.22); }
#kpi-garantias:hover { box-shadow: 0 12px 36px rgba(52, 211, 153, 0.22); }
⋮----
#kpi-caja .kpi-icon {
⋮----
#kpi-saldo .kpi-icon {
⋮----
#kpi-trabajos .kpi-icon {
⋮----
#kpi-garantias .kpi-icon {
⋮----
.btn-chart-toggle.active, .btn-chart-type.active, .btn-payment-view.active {
⋮----
.top-item {
⋮----
.top-item:hover {
⋮----
.top-rank.rank-4,
⋮----
.chart-grid-line {
⋮----
.chart-tooltip-frame {
⋮----
.chart-tooltip-title {
⋮----
.autocomplete-suggestions {
⋮----
.autocomplete-suggestion-item {
⋮----
.autocomplete-suggestion-item:hover {
⋮----
.suggestion-name,
⋮----
.suggestion-code {
⋮----
.suggestion-stock.stock-ok {
⋮----
.suggestion-stock.stock-low {
⋮----
.suggestion-stock.stock-out {
⋮----
.btn-link-code {
⋮----
.btn-link-code:hover {
⋮----
.qr-scanner-card {
⋮----
.qr-scanner-card:hover {
````

## File: src/preload/preload.js
````javascript
list: (filters)
get: (id)
create: (data)
update: (id, data)
listPayments: (id)
addPayment: (id, data)
updatePayment: (id, paymentId, data)
payOff: (id)
deliver: (id)
refreshWarranty: (id)
archive: (id)
trash: (id)
restore: (id)
⋮----
cancel: (id, reason)
generateTicket: (sale)
openWhatsApp: (sale)
updateNote: (id, note)
⋮----
getByCode: (code)
⋮----
delete: (id)
getMovements: (productId)
adjustStock: (id, quantity, type, concept)
⋮----
start: ()
stop: ()
getStatus: ()
⋮----
generate: (params)
exportPdf: (reportData)
⋮----
getCounts: ()
clearOrdersAndSales: ()
⋮----
getAppSettings: ()
update: (updates)
⋮----
getSettings: ()
updateSettings: (updates)
createBackup: ()
listBackups: ()
restoreBackup: (backupId)
deleteBackup: (backupId)
pruneOldBackups: (maxBackups)
chooseDestination: ()
exportData: ()
importData: ()
onStatus: (callback)
⋮----
uploadEvidence: (orderId, folio, type)
getEvidence: (orderId)
deleteEvidence: (photoId)
⋮----
start: (orderId)
getInfo: (orderId)
close: (orderId)
deletePhoto: (photoId)
openFolder: (orderId)
⋮----
generate: (order)
⋮----
generate: (folio)
generateGeneric: (text)
⋮----
open: (order, type)
⋮----
getDashboardStats: ()
⋮----
openExternal: (url)
⋮----
relaunch: ()
⋮----
get: ()
save: (newConfig)
````

## File: src/main/main.js
````javascript
const notifyBackupStatus = (message, variant = 'info') =>
⋮----
const toggleDevTools = (window) =>
⋮----
const buildContextMenuForSelection = (params) =>
⋮----
const buildDevelopmentMenu = (window) =>
⋮----
click: ()
⋮----
const createWindow = (mode = 'full', remoteServerUrl = '') =>
⋮----
const cleanupRuntime = () =>
````

## File: src/renderer/index.html
````html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ReparaCell Cabada</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="css/styles.css">
    <link rel="stylesheet" href="css/styles.dark.css" id="theme-stylesheet" disabled>
    <link rel="stylesheet" href="css/theme.purple-lowspec.css" id="lowspec-theme-stylesheet" disabled>
</head>
<body>
    <div class="app-container">
        <aside class="sidebar">
            <div class="sidebar-header">
                <div class="sidebar-brand">
                    <div class="brand-icon-wrapper">
                        <i class="fa-solid fa-screwdriver-wrench"></i>
                    </div>
                    <h2 id="sidebar-business-name">ReparaCell Cabada</h2>
                </div>
            </div>
            <nav class="sidebar-nav">
                <a href="#" class="nav-item active" data-view="overview">
                    <i class="fa-solid fa-gauge-high"></i>
                    <span>Visión General</span>
                </a>
                <a href="#" class="nav-item" data-view="dashboard">
                    <i class="fa-solid fa-chart-pie"></i>
                    <span>Ordenes</span>
                </a>
                <a href="#" class="nav-item" data-view="sales">
                    <i class="fa-solid fa-cart-shopping"></i>
                    <span>Ventas</span>
                </a>
                <a href="#" class="nav-item" data-view="inventory">
                    <i class="fa-solid fa-boxes-stacked"></i>
                    <span>Inventario</span>
                </a>
                <a href="#" class="nav-item" data-view="order-form">
                    <i class="fa-solid fa-plus-circle"></i>
                    <span>Nueva Orden</span>
                </a>
                <a href="#" class="nav-item" data-view="sale-form">
                    <i class="fa-solid fa-circle-plus"></i>
                    <span>Nueva Venta</span>
                </a>
                <div class="nav-dropdown" id="nav-dropdown-otros">
                    <a href="#" class="nav-item" id="btn-toggle-otros">
                        <i class="fa-solid fa-ellipsis"></i>
                        <span>Otros</span>
                        <i class="fa-solid fa-chevron-down dropdown-arrow"></i>
                    </a>
                    <div class="dropdown-submenu" id="otros-submenu">
                        <a href="#" class="nav-item" data-view="reports">
                            <i class="fa-solid fa-chart-line"></i>
                            <span>Reportes</span>
                        </a>
                    </div>
                </div>
                <a href="#" class="nav-item" data-view="settings">
                    <i class="fa-solid fa-gear"></i>
                    <span>Configuraciones</span>
                </a>
            </nav>
        </aside>
        <main class="main-content">
            <header class="topbar">
                <div class="topbar-left">
                    <button type="button" id="sidebar-toggle" class="sidebar-toggle" aria-label="Contraer menú"
                        title="Contraer menú">
                        <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    <h1 id="page-title">Ordenes</h1>
                </div>
                <div class="topbar-actions">
                    <span id="clock">--:--</span>
                </div>
            </header>
            <div class="view-container" id="views-container">
            </div>
        </main>
    </div>
    <div class="evidence-viewer" id="evidence-viewer" hidden>
        <div class="evidence-viewer-backdrop" data-close-evidence-viewer></div>
        <div class="evidence-viewer-dialog" role="dialog" aria-modal="true" aria-label="Visor de evidencia">
            <div class="evidence-viewer-header">
                <div class="evidence-viewer-title-wrap">
                    <p class="evidence-viewer-eyebrow">Galería de evidencia</p>
                    <h3 id="evidence-viewer-title">Foto</h3>
                    <p class="evidence-viewer-caption" id="evidence-viewer-caption"></p>
                </div>
                <div class="evidence-viewer-header-actions">
                    <span class="evidence-viewer-counter" id="evidence-viewer-counter">1 / 1</span>
                    <button type="button" class="btn btn-icon btn-secondary evidence-viewer-close"
                        id="btn-evidence-viewer-close" data-close-evidence-viewer aria-label="Cerrar visor">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
            <div class="evidence-viewer-stage" id="evidence-viewer-stage">
                <button type="button" class="btn btn-icon btn-secondary evidence-viewer-nav evidence-viewer-nav--prev"
                    id="btn-evidence-viewer-prev" aria-label="Foto anterior">
                    <i class="fa-solid fa-chevron-left"></i>
                </button>
                <div class="evidence-viewer-media">
                    <img id="evidence-viewer-image" alt="Vista completa de la evidencia">
                </div>
                <button type="button" class="btn btn-icon btn-secondary evidence-viewer-nav evidence-viewer-nav--next"
                    id="btn-evidence-viewer-next" aria-label="Foto siguiente">
                    <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        </div>
    </div>
    <div class="sale-cancel-modal" id="backup-restore-modal" hidden>
        <div class="sale-cancel-backdrop" data-close-backup-restore-modal></div>
        <div class="sale-cancel-dialog" role="dialog" aria-modal="true" aria-labelledby="backup-restore-title">
            <div class="sale-cancel-header">
                <div>
                    <p class="sale-cancel-eyebrow">Restaurar respaldo</p>
                    <h3 id="backup-restore-title">Confirmar restauración</h3>
                    <p class="sale-cancel-help">La restauración sobrescribirá los datos actuales. Se hará una copia
                        de seguridad previa antes de continuar.</p>
                </div>
                <button type="button" class="btn btn-icon btn-secondary sale-cancel-close"
                    id="btn-dismiss-restore-backup" aria-label="Cerrar restauración">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="sale-cancel-body">
                <p class="backup-restore-warning">
                    Vas a restaurar: <strong id="backup-restore-name">---</strong>
                </p>
                <p class="backup-restore-details" id="backup-restore-details">
                    La app se recargará automáticamente al terminar.
                </p>
            </div>
            <div class="sale-cancel-actions">
                <button type="button" class="btn btn-danger" id="btn-confirm-restore-backup"><i
                        class="fa-solid fa-rotate-left"></i> Restaurar</button>
                <button type="button" class="btn btn-secondary" id="btn-dismiss-restore-backup-bottom"><i
                        class="fa-solid fa-xmark"></i> Cancelar</button>
            </div>
        </div>
    </div>
    <div class="sale-cancel-modal" id="product-web-qr-modal" hidden>
        <div class="sale-cancel-backdrop" id="btn-close-product-qr-modal-backdrop"></div>
        <div class="sale-cancel-dialog" role="dialog" aria-modal="true" style="width: min(420px, 100%);">
            <div class="sale-cancel-header">
                <div>
                    <p class="sale-cancel-eyebrow">Acceso Móvil / Web</p>
                    <h3 id="product-qr-modal-title">Código QR del Producto</h3>
                    <p class="sale-cancel-help">Escanea este código con tu celular para ver este producto en la web
                        local.</p>
                </div>
                <button type="button" class="btn btn-icon btn-secondary sale-cancel-close"
                    id="btn-close-product-qr-modal-x" aria-label="Cerrar">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="sale-cancel-body"
                style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin: 15px 0;">
                <div id="product-web-qr-container" class="qr-scanner-card">
                    <div class="qr-corner qr-corner-tl"></div>
                    <div class="qr-corner qr-corner-tr"></div>
                    <div class="qr-corner qr-corner-bl"></div>
                    <div class="qr-corner qr-corner-br"></div>
                    <img id="product-web-qr-image" style="max-width: calc(100% - 16px); max-height: calc(100% - 16px); display: block; border-radius: 8px;"
                        alt="QR del producto">
                </div>
                <div style="text-align: center; width: 100%;">
                    <p class="date-meta" id="product-web-qr-code-text"
                        style="font-weight: 700; font-size: 1.1rem; color: var(--primary-color); margin-bottom: 4px;">
                        P-0001</p>
                    <p class="date-meta" id="product-web-qr-name-text" style="font-size: 0.95rem; margin-bottom: 8px;">
                        Cargador C a Lightning</p>
                    <a id="product-web-qr-url" href="#" target="_blank"
                        style="color: var(--primary-light); font-size: 0.85rem; word-break: break-all; text-decoration: underline;">http://--:--</a>
                </div>
                <div id="product-web-qr-status-warning" class="dev-warning"
                    style="display: none; width: 100%; text-align: center;"></div>
            </div>
            <div class="sale-cancel-actions" style="display: flex; gap: 10px;">
                <button type="button" class="btn btn-secondary btn-block" id="btn-close-product-qr-modal"
                    style="flex: 1;"><i class="fa-solid fa-circle-check"></i> Listo</button>
            </div>
        </div>
    </div>
    <div class="sale-cancel-modal" id="sale-cancel-modal" hidden>
        <div class="sale-cancel-backdrop" data-close-sale-cancel-modal></div>
        <div class="sale-cancel-dialog" role="dialog" aria-modal="true" aria-labelledby="sale-cancel-title">
            <div class="sale-cancel-header">
                <div>
                    <p class="sale-cancel-eyebrow">Cancelar venta</p>
                    <h3 id="sale-cancel-title">Motivo de cancelación</h3>
                    <p class="sale-cancel-help">La venta no se borrará del historial. Escribe un motivo antes de
                        confirmar.</p>
                </div>
                <button type="button" class="btn btn-icon btn-secondary sale-cancel-close" id="btn-dismiss-cancel-sale"
                    aria-label="Cerrar cancelación">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="sale-cancel-body">
                <div class="form-group">
                    <label>Motivo de cancelación</label>
                    <textarea id="sale-cancel-reason-input" rows="4" placeholder="Ej. Cliente se arrepintió"></textarea>
                </div>
            </div>
            <div class="sale-cancel-actions">
                <button type="button" class="btn btn-danger" id="btn-confirm-cancel-sale"><i
                        class="fa-solid fa-ban"></i> Confirmar cancelación</button>
                <button type="button" class="btn btn-secondary" id="btn-dismiss-cancel-sale-bottom"><i
                        class="fa-solid fa-xmark"></i> Volver</button>
            </div>
        </div>
    </div>
    <script type="module" src="js/app.js"></script>
</body>
</html>
````

## File: src/renderer/css/styles.css
````css
:root {
⋮----
* {
⋮----
html {
⋮----
body {
⋮----
.app-container {
⋮----
.sidebar {
⋮----
.sidebar-header {
⋮----
.sidebar-brand {
⋮----
.brand-icon-wrapper {
⋮----
.sidebar-brand:hover .brand-icon-wrapper {
⋮----
.sidebar-brand h2 {
⋮----
.sidebar-toggle {
⋮----
.sidebar-toggle:hover {
⋮----
.sidebar-nav {
⋮----
.nav-item[data-view="settings"] {
⋮----
.nav-item {
⋮----
.nav-item i {
⋮----
.nav-item span {
⋮----
.nav-item::before {
⋮----
.nav-item:hover {
⋮----
.nav-item:hover i {
⋮----
.nav-item:hover span {
⋮----
.nav-item.active {
⋮----
.nav-item.active::before {
⋮----
.nav-item.active i {
⋮----
.nav-item.active:hover {
⋮----
.nav-item.active:hover i {
⋮----
.nav-item.active:hover span {
⋮----
/* Dropdown sub-menu in sidebar */
.nav-dropdown {
⋮----
.dropdown-arrow {
⋮----
.nav-dropdown.is-open .dropdown-arrow {
⋮----
.dropdown-submenu {
⋮----
.nav-dropdown.is-open .dropdown-submenu {
⋮----
/* Collapsed sidebar adjustments */
.sidebar.is-collapsed .dropdown-arrow {
⋮----
.sidebar.is-collapsed .dropdown-submenu {
⋮----
.sidebar.is-collapsed .dropdown-submenu .nav-item {
⋮----
/* Responsive/mobile horizontal navbar support */
⋮----
#btn-toggle-otros {
⋮----
.sidebar.is-collapsed {
⋮----
.sidebar.is-collapsed .sidebar-header {
⋮----
.sidebar.is-collapsed .sidebar-brand {
⋮----
.sidebar.is-collapsed .sidebar-brand h2 {
⋮----
.sidebar.is-collapsed .sidebar-nav {
⋮----
.sidebar.is-collapsed .nav-item {
⋮----
.sidebar.is-collapsed .nav-item span {
⋮----
/* Main */
.main-content {
⋮----
.topbar {
⋮----
.topbar-left {
⋮----
.topbar h1 {
⋮----
.view-container {
⋮----
.view {
⋮----
.view.active {
⋮----
/* Buttons */
.btn {
⋮----
.btn-primary { background-color: var(--primary-color); color: white; }
.btn-primary:hover { background-color: var(--primary-hover); box-shadow: 0 10px 18px rgba(15, 91, 220, 0.18); }
⋮----
.btn-secondary { background-color: #edf3f8; color: var(--text-main); border: 1px solid #d7e1eb; }
.btn-secondary:hover { background-color: var(--secondary-hover); }
⋮----
.btn:disabled {
⋮----
.btn-success { background-color: var(--success); color: white; }
.btn-wa { background-color: var(--wa-color); color: white; }
.btn-pdf { background-color: var(--danger); color: white; }
.btn-danger { background-color: var(--danger); color: white; }
.btn-warning { background-color: var(--warning); color: #111827; }
⋮----
.btn-icon { padding: 8px; border-radius: 50%; width: 36px; height: 36px; justify-content: center;}
⋮----
.btn-block { width: 100%; justify-content: center; }
.btn-sm { padding: 6px 12px; font-size: 0.8rem; }
⋮----
/* Inputs & Forms */
.search-bar-container {
⋮----
.search-input, .select-input {
⋮----
.search-input {
.select-input {
.search-input:focus, .select-input:focus {
⋮----
#view-dashboard .search-bar-container #btn-search {
⋮----
#view-dashboard .search-bar-container #btn-search i {
⋮----
#view-dashboard .search-bar-container #search-input {
⋮----
#view-dashboard .search-bar-container #lifecycle-filter {
⋮----
#view-dashboard .search-bar-container #status-filter {
⋮----
#view-dashboard .search-bar-container #sort-order-filter {
⋮----
.modern-form {
⋮----
.form-grid {
⋮----
.form-grid > .form-section:nth-child(1) {
⋮----
.form-grid > .form-section:nth-child(2) {
⋮----
.form-grid > .form-section:nth-child(4) {
⋮----
.form-grid > .form-section:nth-child(3) {
⋮----
.form-section {
⋮----
.form-section::before {
⋮----
.form-section h3 {
⋮----
.form-section.full-width {
⋮----
.form-row {
.form-group.half { flex: 1; }
.form-group.third { flex: 1; }
⋮----
.form-group {
⋮----
.form-group label {
⋮----
.form-group input, .form-group select, .form-group textarea {
⋮----
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
⋮----
.form-actions {
⋮----
/* Table */
.table-container {
⋮----
.data-table {
⋮----
.data-table th, .data-table td {
⋮----
.data-table th {
⋮----
.data-table tbody td {
⋮----
.data-table tbody td:first-child {
⋮----
.data-table tbody tr:hover {
⋮----
.data-table tbody tr:hover td {
⋮----
.data-table .btn-sm {
⋮----
.data-table .btn-sm.btn-secondary {
⋮----
/* Badges */
.badge {
.badge.status-recibido { background: #eaf2ff; color: #175cd3; }
.badge.status-en-revisión { background: #fff1c7; color: #8a5a00; }
.badge.status-en-reparación { background: #d8ecff; color: #164f79; }
.badge.status-listo-para-entregar { background: #daf8e8; color: #077249; }
.badge.status-entregado { background: #c9f4da; color: #087443; }
.badge.status-en-garantía { background: #d1fae5; color: #065f46; }
.badge.status-cancelado { background: #fee2e2; color: #991b1b; }
⋮----
.badge.status-inventory-ok { background: #daf8e8; color: #077249; }
.badge.status-inventory-low { background: #fee2e2; color: #991b1b; }
.badge.status-inventory-out { background: #fee2e2; color: #991b1b; }
⋮----
.badge.warranty-vigente { background: #d1fae5; color: #065f46; }
.badge.warranty-vencida { background: #fee2e2; color: #991b1b; }
.badge.warranty-sin { background: #f1f5f9; color: #475569; }
.badge.warranty-pendiente { background: #fef3c7; color: #92400e; }
.badge.warranty-archivada { background: #e2e8f0; color: #334155; }
.badge.warranty-papelera { background: #fee2e2; color: #991b1b; }
.badge.evidence-status--activa { background: #d1fae5; color: #065f46; }
.badge.evidence-status--vencida { background: #fef3c7; color: #92400e; }
.badge.evidence-status--cerrada { background: #e2e8f0; color: #334155; }
⋮----
/* Badge semánticos generales */
.badge.badge-info    { background: #dbeafe; color: #1e40af; }
.badge.badge-warning { background: #fef3c7; color: #92400e; }
.badge.badge-error   { background: #fee2e2; color: #991b1b; }
.badge.badge-success { background: #d1fae5; color: #065f46; }
⋮----
/* Detail View */
.detail-header {
⋮----
.detail-actions {
⋮----
.detail-actions .btn {
⋮----
.detail-actions .btn-icon {
⋮----
.detail-action-pill {
⋮----
.detail-grid {
⋮----
.detail-column {
⋮----
.detail-card {
⋮----
.detail-note-text {
⋮----
.detail-note-help {
⋮----
.info-card h3, .evidence-card h3, .status-card h3 {
⋮----
.detail-summary-grid {
⋮----
.detail-summary-item {
⋮----
.detail-summary-item:hover {
⋮----
.detail-summary-item.location-highlight {
⋮----
.detail-summary-item.location-highlight:hover {
⋮----
.location-highlight .detail-summary-label {
.location-highlight i {
.location-highlight strong {
⋮----
.detail-summary-item strong {
⋮----
.detail-summary-label i {
⋮----
.detail-summary-meta {
⋮----
.detail-summary-meta:hover {
⋮----
.detail-summary-meta strong {
⋮----
.detail-cost-strip {
⋮----
.detail-cost-item {
⋮----
.detail-cost-item strong {
⋮----
.detail-cost-item:nth-child(3) strong {
⋮----
.payments-card {
⋮----
.payments-header {
⋮----
.payments-header h3 {
⋮----
.payment-status-note {
⋮----
.payment-status-note.is-paid {
⋮----
.payment-form {
⋮----
.payment-form .form-group {
⋮----
.payments-list {
⋮----
.payment-row {
⋮----
.payment-row > div {
⋮----
.payment-row span,
⋮----
.payment-row span {
⋮----
.payment-row small {
⋮----
.payment-row strong {
⋮----
.payment-row-actions {
⋮----
.payment-row-editing {
⋮----
.payment-edit-field {
⋮----
.payment-edit-field label {
⋮----
.payment-edit-field input {
⋮----
.payment-edit-field input:focus {
⋮----
.payment-edit-actions {
⋮----
.payments-empty {
⋮----
.sales-toolbar {
⋮----
.sales-toolbar .search-bar-container {
⋮----
.sales-searchbar {
⋮----
.sales-search-field {
⋮----
.sales-search-field i {
⋮----
.sales-search-field .search-input {
⋮----
.sales-toolbar .btn {
⋮----
#btn-new-sale {
⋮----
.sale-layout {
⋮----
.sale-register-title {
⋮----
.sale-register-title i {
⋮----
.sale-register-badge {
⋮----
.sale-entry-card,
⋮----
.sale-summary-header {
⋮----
.sale-summary-header h3 {
⋮----
.sale-summary-header p {
⋮----
.sale-summary-section {
⋮----
.sale-summary-section h4 {
⋮----
.sale-payment-grid,
⋮----
.sale-payment-grid .form-group,
⋮----
.sale-payment-grid .form-group:first-child,
⋮----
.sale-item-form {
⋮----
.sale-item-form .form-group {
⋮----
.sale-item-form input,
⋮----
.sale-summary-card textarea {
⋮----
.sale-item-form input:focus,
⋮----
.sale-cart-list {
⋮----
.sale-cart-row {
⋮----
.sale-cart-row > div {
⋮----
.sale-cart-row span {
⋮----
.sale-cart-row strong {
⋮----
.sale-totals {
⋮----
.sale-totals-primary {
⋮----
.sale-totals div {
⋮----
.sale-totals span {
⋮----
.sale-totals strong {
⋮----
.sale-totals div:nth-child(3) {
⋮----
.sale-totals div:nth-child(3) strong {
⋮----
.sale-totals-primary div:nth-child(3) {
⋮----
.sale-totals-primary div:nth-child(3) span {
⋮----
.sale-totals-primary div:nth-child(3) strong {
⋮----
.sale-detail-items-card {
⋮----
.sale-cancel-actions {
⋮----
.settings-card {
⋮----
.settings-section {
⋮----
.settings-business-field {
⋮----
.settings-header h3 {
⋮----
.settings-header p {
⋮----
.settings-warning {
⋮----
.settings-warning i {
⋮----
.settings-warning strong {
⋮----
.settings-warning p {
⋮----
.settings-meta {
⋮----
.settings-confirm-group code {
⋮----
.settings-confirm-group input {
⋮----
.settings-status {
⋮----
.settings-status.is-info {
⋮----
.settings-status.is-warning {
⋮----
.settings-status.is-success {
⋮----
.settings-status.is-error {
⋮----
.backup-section {
⋮----
.backup-destination-field {
⋮----
.backup-path-row {
⋮----
.backup-options-grid {
⋮----
.backup-toggle-field {
⋮----
.backup-toggle {
⋮----
.backup-toggle input {
⋮----
.backup-actions {
⋮----
.backup-actions .btn {
⋮----
.backup-table-container {
⋮----
.backup-table .backup-row-actions,
⋮----
.backup-row-actions .btn {
⋮----
.backup-row-actions .btn i {
⋮----
.backup-restore-warning {
⋮----
.backup-restore-details {
⋮----
.sale-cancel-modal {
⋮----
.sale-cancel-modal[hidden] {
⋮----
.sale-cancel-backdrop {
⋮----
.sale-cancel-dialog {
⋮----
.sale-cancel-header {
⋮----
.sale-cancel-eyebrow {
⋮----
.sale-cancel-header h3 {
⋮----
.sale-cancel-help {
⋮----
.sale-cancel-close {
⋮----
.sale-cancel-body textarea {
⋮----
.detail-summary-label {
⋮----
.status-updater {
⋮----
.status-updater label {
⋮----
.detail-separator {
⋮----
.status-card .detail-deliver-button {
⋮----
.date-editor-card {
⋮----
.date-editor-card h4 {
⋮----
.order-lifecycle-card h4 {
⋮----
.date-meta {
⋮----
.warranty-status-note {
⋮----
.warranty-status-note.is-ok {
⋮----
.warranty-status-note.is-pending {
⋮----
.warranty-status-note.is-idle {
⋮----
.warranty-refresh-banner {
⋮----
.warranty-refresh-banner[hidden] {
⋮----
.warranty-refresh-banner strong {
⋮----
.warranty-refresh-banner p {
⋮----
.order-lifecycle-card {
⋮----
.order-lifecycle-help {
⋮----
.order-lifecycle-actions {
⋮----
.order-lifecycle-actions .btn {
⋮----
.date-editor-grid {
⋮----
.date-input {
⋮----
.date-input:focus {
⋮----
.status-control-row {
⋮----
.status-control-row .status-select {
⋮----
.detail-deliver-button {
⋮----
.status-select {
⋮----
.status-select:hover {
⋮----
.status-select:focus {
⋮----
.evidence-header {
⋮----
.evidence-help {
⋮----
.evidence-toolbar {
⋮----
.evidence-layout {
⋮----
.evidence-qr-panel {
⋮----
.evidence-qr-frame {
⋮----
.evidence-qr-frame img {
⋮----
.evidence-qr-placeholder {
⋮----
.evidence-qr-placeholder-card {
⋮----
.evidence-qr-placeholder-mark {
⋮----
.evidence-qr-placeholder p {
⋮----
.evidence-meta-lines {
⋮----
.evidence-warning {
⋮----
.evidence-missing-panel {
⋮----
.evidence-missing-panel h4 {
⋮----
.evidence-missing-list {
⋮----
.evidence-missing-list li {
⋮----
.evidence-missing-list li.is-uploaded {
⋮----
.evidence-missing-list li.is-missing {
⋮----
/* Evidence Gallery */
.evidence-gallery {
⋮----
.evidence-item {
⋮----
.evidence-item img {
⋮----
.evidence-label {
⋮----
.evidence-delete {
⋮----
.evidence-item-actions {
⋮----
.evidence-item-actions .btn {
⋮----
.evidence-viewer {
⋮----
.evidence-viewer[hidden] {
⋮----
.evidence-viewer-backdrop {
⋮----
.evidence-viewer-dialog {
⋮----
.evidence-viewer-header {
⋮----
.evidence-viewer-title-wrap {
⋮----
.evidence-viewer-eyebrow {
⋮----
.evidence-viewer-title-wrap h3 {
⋮----
.evidence-viewer-caption {
⋮----
.evidence-viewer-header-actions {
⋮----
.evidence-viewer-counter {
⋮----
.evidence-viewer-close {
⋮----
.evidence-viewer-stage {
⋮----
.evidence-viewer-nav {
⋮----
.evidence-viewer-media {
⋮----
.evidence-viewer-media img {
⋮----
.empty-state {
⋮----
.dev-debug-card {
⋮----
.dev-debug-header {
⋮----
.dev-debug-header h3 {
⋮----
.dev-debug-header p {
⋮----
.badge-debug {
⋮----
.dev-debug-grid {
⋮----
.dev-debug-grid > div {
⋮----
.dev-debug-full {
⋮----
.dev-label {
⋮----
.dev-debug-grid strong,
⋮----
.dev-warning {
⋮----
.dev-debug-actions {
⋮----
.dev-debug-actions .btn {
⋮----
.detail-summary-grid,
⋮----
.search-bar-container,
⋮----
.form-grid > .form-section:nth-child(1),
⋮----
.form-grid > .form-section.full-width {
⋮----
.search-bar-container .btn {
⋮----
scrollbar-width: none; /* Firefox */
⋮----
.sidebar-nav::-webkit-scrollbar {
⋮----
display: none; /* WebKit */
⋮----
.sidebar.is-collapsed .sidebar-brand h2,
⋮----
.dashboard-kpis-grid {
⋮----
.kpi-card {
⋮----
.kpi-icon {
⋮----
.kpi-value {
⋮----
.kpi-label {
⋮----
.kpi-subtext {
⋮----
.dashboard-row {
⋮----
.chart-wrapper,
⋮----
.pie-chart-svg-wrapper {
⋮----
.pie-segment {
⋮----
.pie-segment:hover,
⋮----
.pie-chart-legend {
⋮----
.pie-legend-item {
⋮----
.pie-legend-value {
⋮----
.data-table th,
⋮----
.dashboard-table th {
⋮----
.dashboard-table td {
⋮----
.evidence-toolbar .btn {
⋮----
.sales-toolbar .btn,
⋮----
.backup-path-row,
⋮----
.backup-row-actions {
⋮----
.search-input,
⋮----
.payment-form,
⋮----
.payment-form .btn,
⋮----
.payment-row-actions,
⋮----
.status-control-row .btn {
⋮----
.evidence-gallery,
⋮----
.form-grid,
⋮----
#kpi-caja { --kpi-color: var(--primary-color); }
#kpi-saldo { --kpi-color: var(--warning); }
#kpi-trabajos { --kpi-color: var(--info); }
#kpi-garantias { --kpi-color: var(--success); }
⋮----
.kpi-card::before {
⋮----
.kpi-card:hover::before {
⋮----
/* Radial background glow on hover */
#kpi-caja { background-image: radial-gradient(circle at 100% 0%, rgba(15, 91, 220, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
#kpi-saldo { background-image: radial-gradient(circle at 100% 0%, rgba(245, 158, 11, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
#kpi-trabajos { background-image: radial-gradient(circle at 100% 0%, rgba(59, 130, 246, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
#kpi-garantias { background-image: radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.03), transparent 65%), linear-gradient(180deg, #ffffff 0%, #fbfdff 100%); }
⋮----
.kpi-card:hover {
⋮----
/* Privacy censorship overlay */
.kpi-card.is-censored .kpi-value {
.kpi-card.is-censored .kpi-value::before {
.kpi-card.is-censored .kpi-subtext {
.kpi-card.is-censored .kpi-subtext::before {
⋮----
#kpi-caja:hover { box-shadow: 0 12px 30px rgba(15, 91, 220, 0.1), var(--shadow-sm); }
#kpi-saldo:hover { box-shadow: 0 12px 30px rgba(245, 158, 11, 0.1), var(--shadow-sm); }
#kpi-trabajos:hover { box-shadow: 0 12px 30px rgba(59, 130, 246, 0.1), var(--shadow-sm); }
#kpi-garantias:hover { box-shadow: 0 12px 30px rgba(16, 185, 129, 0.1), var(--shadow-sm); }
⋮----
.kpi-icon i {
⋮----
.kpi-card:hover .kpi-icon {
⋮----
.kpi-card:hover .kpi-icon i {
⋮----
#kpi-caja .kpi-icon {
⋮----
#kpi-saldo .kpi-icon {
⋮----
#kpi-trabajos .kpi-icon {
⋮----
#kpi-garantias .kpi-icon {
⋮----
.kpi-info {
⋮----
.kpi-value.text-primary { color: var(--primary-color); }
.kpi-value.text-warning { color: var(--warning); }
.kpi-value.text-success { color: var(--success); }
⋮----
.dashboard-col {
⋮----
.dashboard-col.col-7 {
⋮----
.dashboard-col.col-5 {
⋮----
.dashboard-col.col-12 {
⋮----
/* Gráfico Histórico */
.chart-card {
⋮----
.chart-header {
⋮----
.chart-header-title h3 {
⋮----
.chart-header-title p {
⋮----
.chart-controls-group {
⋮----
.chart-controls {
⋮----
.btn-chart-toggle, .btn-chart-type, .btn-payment-view {
⋮----
.btn-chart-toggle.active, .btn-chart-type.active, .btn-payment-view.active {
⋮----
.chart-legend {
⋮----
.legend-item {
⋮----
.legend-color {
⋮----
.legend-color.color-income {
⋮----
.legend-color.color-jobs-created {
⋮----
.legend-color.color-jobs-delivered {
⋮----
.chart-wrapper {
⋮----
.overview-chart-container {
⋮----
.chart-loading {
⋮----
/* Distribución y Listas */
.distribution-card {
⋮----
.distribution-card h3 {
⋮----
.distribution-item {
⋮----
.distribution-item-info {
⋮----
.distribution-item-name {
⋮----
.distribution-item-value {
⋮----
.distribution-bar-track {
⋮----
.distribution-bar-fill {
⋮----
/* Colores de distribución */
.bar-income { background-color: var(--primary-color); }
.bar-pending { background-color: var(--warning); }
.bar-active { background-color: var(--info); }
.bar-success { background-color: var(--success); }
.bar-accent { background-color: #8b5cf6; }
⋮----
/* Tabla del Dashboard */
.table-card {
⋮----
.card-header-with-action {
⋮----
.card-header-with-action h3 {
⋮----
.dashboard-table-container {
⋮----
.dashboard-table {
⋮----
.dashboard-table tbody td {
⋮----
.btn-table-action {
⋮----
/* Tops */
.tops-card {
⋮----
.tops-card h3 {
⋮----
.tabs-sublevel {
⋮----
.tab-sub-btn {
⋮----
.tab-sub-btn:hover {
⋮----
.tab-sub-btn.active {
⋮----
.top-list-container {
⋮----
.top-item {
⋮----
.top-item:hover {
⋮----
.top-item-left {
⋮----
.top-rank {
⋮----
.top-rank.rank-1 { background-color: #f59e0b; }
.top-rank.rank-2 { background-color: #94a3b8; }
.top-rank.rank-3 { background-color: #b45309; }
.top-rank.rank-4 { background-color: #cbd5e1; color: var(--text-muted); }
.top-rank.rank-5 { background-color: #cbd5e1; color: var(--text-muted); }
⋮----
.top-name {
⋮----
.top-count-badge {
⋮----
.dashboard-empty-msg {
⋮----
.dashboard-empty-msg i {
⋮----
/* Gráficos SVG */
.chart-svg {
⋮----
.chart-axis-line {
⋮----
.chart-grid-line {
⋮----
.chart-axis-text {
⋮----
.chart-bar {
⋮----
.chart-bar:hover {
⋮----
.chart-line {
⋮----
.chart-line.line-income {
⋮----
.chart-line.line-created {
⋮----
.chart-line.line-delivered {
⋮----
.chart-point {
⋮----
.chart-point:hover {
⋮----
.chart-point.point-income { fill: var(--primary-color); stroke: #ffffff; stroke-width: 1.5; }
.chart-point.point-created { fill: var(--warning); stroke: #ffffff; stroke-width: 1.5; }
.chart-point.point-delivered { fill: var(--success); stroke: #ffffff; stroke-width: 1.5; }
⋮----
.chart-tooltip-frame {
⋮----
.chart-tooltip-text {
⋮----
.chart-tooltip-title {
⋮----
.chart-tooltip-value {
⋮----
/* Payment distribution views */
.distribution-header {
⋮----
.distribution-header h3 {
⋮----
.pie-chart-container {
⋮----
.pie-segment:hover, .pie-segment.is-highlighted {
⋮----
.pie-legend-color {
⋮----
.pie-legend-info {
⋮----
.pie-legend-name {
⋮----
/* Top Brand/Model/Type Icons */
.top-item-icon-wrapper {
⋮----
.top-item-icon-wrapper i {
⋮----
/* Specific Brands */
.top-item-icon-wrapper.brand-apple {
.top-item-icon-wrapper.brand-samsung {
.top-item-icon-wrapper.brand-xiaomi {
.top-item-icon-wrapper.brand-huawei {
.top-item-icon-wrapper.brand-motorola {
.top-item-icon-wrapper.brand-oppo {
.top-item-icon-wrapper.brand-lg {
.top-item-icon-wrapper.brand-sony {
⋮----
/* Category Icons */
.top-item-icon-wrapper.type-icon {
⋮----
.top-item-icon-wrapper svg {
⋮----
/* Dashboard warranties table enhancements */
.folio-badge {
⋮----
.customer-cell-name {
⋮----
.device-cell {
⋮----
.device-name {
⋮----
.btn-table-action:hover {
⋮----
#clock {
⋮----
#clock i {
⋮----
.clock-date {
⋮----
.clock-divider {
⋮----
.clock-time {
⋮----
#view-dashboard .search-bar-container #search-input,
⋮----
.autocomplete-suggestions {
⋮----
.autocomplete-suggestion-item {
⋮----
.autocomplete-suggestion-item:hover {
⋮----
.autocomplete-suggestion-item:last-child {
⋮----
.suggestion-main {
⋮----
.suggestion-code {
⋮----
.suggestion-name {
⋮----
.suggestion-details {
⋮----
.suggestion-stock {
⋮----
.suggestion-stock.stock-ok {
⋮----
.suggestion-stock.stock-low {
⋮----
.suggestion-stock.stock-out {
⋮----
.suggestion-price {
⋮----
.btn-link-code {
⋮----
.btn-link-code:hover {
⋮----
.qr-scanner-card {
⋮----
.qr-scanner-card:hover {
⋮----
.qr-scanner-card::after {
⋮----
.qr-corner {
⋮----
.qr-corner-tl {
⋮----
.qr-corner-tr {
⋮----
.qr-corner-bl {
⋮----
.qr-corner-br {
````

## File: src/renderer/js/app.js
````javascript
async init()
⋮----
async loadViews()
⋮----
bindEvents()
⋮----
setupDevPanel()
⋮----
updateClock()
⋮----
setupSidebarCollapse()
⋮----
setupKpiCajaPrivacy()
⋮----
setSidebarCollapsed(collapsed, persist = true)
⋮----
toggleSidebarCollapse()
⋮----
getBusinessInitials(name)
⋮----
showView(viewId)
⋮----
getBadgeClass(status)
⋮----
getWarrantyBadgeClass(status)
````
