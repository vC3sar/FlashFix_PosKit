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
.gitignore
package.json
src/main/database.js
src/main/evidence-photo.service.js
src/main/evidence-server.service.js
src/main/evidence-session.service.js
src/main/files.service.js
src/main/main.js
src/main/maintenance.service.js
src/main/orders.service.js
src/main/pdf-layout.js
src/main/pdf.service.js
src/main/qr.service.js
src/main/sales.service.js
src/main/settings.service.js
src/main/stats.service.js
src/main/whatsapp.service.js
src/preload/preload.js
src/renderer/css/evidence.css
src/renderer/css/evidence.dark.css
src/renderer/css/styles.css
src/renderer/css/styles.dark.css
src/renderer/evidence.html
src/renderer/index.html
src/renderer/js/app.js
src/renderer/js/evidence.js
```

# Files

## File: .gitignore
```
/data
/node_modules
/package-lock.json
```

## File: package.json
```json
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
    "better-sqlite3": "^12.10.0",
    "dayjs": "^1.11.21",
    "electron": "41.6.1",
    "express": "^5.2.1",
    "image-size": "^2.0.2",
    "multer": "^2.1.1",
    "nanoid": "^5.1.11",
    "pdfkit": "^0.18.0",
    "qrcode": "^1.5.4"
  }
}
```

## File: src/main/evidence-session.service.js
```javascript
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
```

## File: src/main/maintenance.service.js
```javascript
function normalizeMoney(value)
⋮----
function getMaintenanceCounts()
⋮----
function clearOrdersAndSalesData()
```

## File: src/main/pdf-layout.js
```javascript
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
```

## File: src/main/qr.service.js
```javascript
async function generateOrderQR(folio)
```

## File: src/main/files.service.js
```javascript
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
```

## File: src/main/settings.service.js
```javascript
function normalizeThemeMode(value)
⋮----
function getSettingValue(key, fallback = '')
⋮----
function setSettingValue(key, value)
⋮----
function getAppSettings()
⋮----
function updateAppSettings(updates =
```

## File: src/main/sales.service.js
```javascript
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
```

## File: src/main/stats.service.js
```javascript
function normalizeMoney(value)
⋮----
async function getDashboardStats()
```

## File: src/renderer/css/evidence.dark.css
```css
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
```

## File: src/main/evidence-photo.service.js
```javascript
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
```

## File: src/renderer/js/evidence.js
```javascript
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
```

## File: src/main/evidence-server.service.js
```javascript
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
```

## File: src/main/pdf.service.js
```javascript
function getWarrantyTermsText(order)
⋮----
function getWorkDoneText(order)
⋮----
async function generatePdf(order)
```

## File: src/renderer/css/evidence.css
```css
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
```

## File: src/renderer/evidence.html
```html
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
```

## File: src/main/whatsapp.service.js
```javascript
function generateWhatsAppLink(order, type = "received")
⋮----
// Limpiar: dejar solo números
⋮----
// Si tiene 10 dígitos (formato México clásico), anteponer 52
⋮----
function generateSaleWhatsAppLink(sale)
```

## File: src/main/database.js
```javascript
function initDatabase(userDataPath)
⋮----
function createTables()
⋮----
function ensureColumn(tableName, columnName, columnDefinition)
⋮----
function getDb()
```

## File: src/renderer/css/styles.dark.css
```css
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
.nav-item:hover {
⋮----
.nav-item.active {
⋮----
.search-input,
⋮----
.select-input {
⋮----
.status-select {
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
.kpi-card:hover {
⋮----
.btn-chart-toggle.active {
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
```

## File: src/preload/preload.js
```javascript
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
⋮----
getCounts: ()
clearOrdersAndSales: ()
⋮----
getAppSettings: ()
update: (updates)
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
⋮----
open: (order, type)
⋮----
getDashboardStats: ()
⋮----
openExternal: (url)
```

## File: src/main/orders.service.js
```javascript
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
```

## File: src/main/main.js
```javascript
const toggleDevTools = (window) =>
⋮----
const buildContextMenuForSelection = (params) =>
⋮----
const buildDevelopmentMenu = (window) =>
⋮----
click: ()
⋮----
const createWindow = () =>
```

## File: src/renderer/index.html
```html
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
</head>
<body>
    <div class="app-container">
        <aside class="sidebar">
            <div class="sidebar-header">
                <div class="sidebar-brand">
                    <i class="fa-solid fa-wrench"></i>
                    <h2 id="sidebar-business-name">ReparaCell Cabada</h2>
                </div>
                <button type="button" id="sidebar-toggle" class="sidebar-toggle" aria-label="Contraer menú"
                    title="Contraer menú">
                    <i class="fa-solid fa-angles-left"></i>
                </button>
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
                <a href="#" class="nav-item" data-view="order-form">
                    <i class="fa-solid fa-plus-circle"></i>
                    <span>Nueva Orden</span>
                </a>
                <a href="#" class="nav-item" data-view="sale-form">
                    <i class="fa-solid fa-circle-plus"></i>
                    <span>Nueva Venta</span>
                </a>
                <a href="#" class="nav-item" data-view="settings">
                    <i class="fa-solid fa-gear"></i>
                    <span>Configuraciones</span>
                </a>
            </nav>
        </aside>
        <main class="main-content">
            <header class="topbar">
                <h1 id="page-title">Ordenes</h1>
                <div class="topbar-actions">
                    <span id="clock">--:--</span>
                </div>
            </header>
            <div class="view-container">
                <div id="view-overview" class="view active">
                    <div class="dashboard-kpis-grid">
                        <div class="kpi-card" id="kpi-caja">
                            <div class="kpi-icon"><i class="fa-solid fa-cash-register"></i></div>
                            <div class="kpi-info">
                                <span class="kpi-label">Caja Total</span>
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
                                    <div class="chart-controls">
                                        <button class="btn btn-sm btn-chart-toggle active" data-days="15">15 días</button>
                                        <button class="btn btn-sm btn-chart-toggle" data-days="30">30 días</button>
                                    </div>
                                </div>
                                <div class="chart-legend">
                                    <span class="legend-item"><span class="legend-color color-income"></span> Ingresos ($)</span>
                                    <span class="legend-item"><span class="legend-color color-jobs-created"></span> Equipos Ingresados</span>
                                    <span class="legend-item"><span class="legend-color color-jobs-delivered"></span> Equipos Entregados</span>
                                </div>
                                <div class="chart-wrapper">
                                    <div id="overview-chart-container" class="overview-chart-container">
                                        <div class="chart-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Cargando gráfico...</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="dashboard-col col-5">
                            <div class="detail-card distribution-card">
                                <h3><i class="fa-solid fa-wallet"></i> Métodos de Pago (Ventas)</h3>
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
                                </select>
                            </div>
                            <div class="sale-cancel-actions settings-actions">
                                <button type="button" class="btn btn-primary" id="btn-save-theme-mode"><i
                                        class="fa-solid fa-palette"></i> Guardar tema</button>
                            </div>
                            <div class="settings-status" id="settings-theme-status" aria-live="polite"></div>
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
                                <div class="form-group sale-description-field">
                                    <label>Descripción del producto o servicio</label>
                                    <input type="text" id="sale-item-description"
                                        placeholder="Ej. Cargador, mica, servicio express">
                                </div>
                                <div class="form-group">
                                    <label>Cantidad</label>
                                    <input type="number" step="0.001" min="0.001" id="sale-item-quantity" value="1">
                                </div>
                                <div class="form-group">
                                    <label>Precio unitario</label>
                                    <input type="number" step="0.01" min="0" id="sale-item-price" value="0">
                                </div>
                                <button type="button" class="btn btn-primary" id="btn-add-sale-item"><i
                                        class="fa-solid fa-plus"></i> Agregar al carrito</button>
                            </div>
                            <div class="sale-cart-list" id="sale-cart-list"></div>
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
                                        <input type="number" step="0.01" min="0" id="sale-cash-received" value="0">
                                    </div>
                                    <div class="form-group">
                                        <label>Descuento</label>
                                        <input type="number" step="0.01" min="0" id="sale-discount" value="0">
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
                                <p class="date-meta"><strong>Nota:</strong> <span id="sale-detail-note">--</span></p>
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
                        <div class="detail-card sale-detail-items-card">
                            <h3>Conceptos vendidos</h3>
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
                                    <small class="detail-note-help">Solo visible para el técnico. No se incluye en PDF ni en mensajes al cliente.</small>
                                </div>
                            </div>
                            <div class="form-section">
                                <h3><i class="fa-solid fa-money-bill-wave"></i> Costos</h3>
                                <div class="form-row">
                                    <div class="form-group third">
                                        <label>Costo Total ($)</label>
                                        <input type="number" step="0.01" id="f-total_cost" value="0">
                                    </div>
                                    <div class="form-group third">
                                        <label>Anticipo ($)</label>
                                        <input type="number" step="0.01" id="f-advance_payment" value="0">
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
                                <p class="detail-note-help">Solo visible para el técnico. No se imprime en el PDF ni se envía por WhatsApp.</p>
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
    <script src="js/app.js"></script>
</body>
</html>
```

## File: src/renderer/js/app.js
```javascript
init()
⋮----
bindEvents()
⋮----
setupDevPanel()
⋮----
updateClock()
⋮----
setupSidebarCollapse()
⋮----
setSidebarCollapsed(collapsed, persist = true)
⋮----
toggleSidebarCollapse()
⋮----
showView(viewId)
⋮----
clearEvidencePolling()
⋮----
startEvidencePolling()
⋮----
getBadgeClass(status)
⋮----
getEvidenceStatusClass(status)
⋮----
getEvidencePhotoLabel(photo)
⋮----
getWarrantyBadgeClass(status)
⋮----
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
renderSettingsBusinessStatus(message, variant = 'default')
⋮----
renderSettingsThemeStatus(message, variant = 'default')
⋮----
async saveBusinessName()
⋮----
async saveThemeMode()
⋮----
updateSettingsClearButtonState()
⋮----
renderSettingsStatus(message, variant = 'default')
⋮----
async clearSalesAndOrdersData()
⋮----
toDatetimeLocalValue(value)
⋮----
const pad = (number)
⋮----
fromDatetimeLocalValue(value)
⋮----
formatDateTimeShort(value)
⋮----
formatMoney(value)
⋮----
getDashboardDate(order)
⋮----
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
renderOrderLifecycleActions(order)
⋮----
setEvidenceBadge(el, status)
⋮----
scheduleOrderSearch(delay = 250)
⋮----
scheduleSalesSearch(delay = 250)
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
async refreshWarranty()
⋮----
async archiveCurrentOrder()
⋮----
async trashCurrentOrder()
⋮----
async restoreCurrentOrder()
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
⋮----
// ==========================================
// METODOS DEL DASHBOARD (VISIÓN GENERAL)
// ==========================================
⋮----
async loadDashboardStats()
⋮----
renderDashboardPayments()
⋮----
renderDashboardStatus()
⋮----
renderDashboardWarranties()
⋮----
renderDashboardReadyToDeliver()
⋮----
viewOrderDetailFromDashboard(orderId)
⋮----
renderDashboardTops(type = 'marcas')
⋮----
renderDashboardChart(days = 15)
⋮----
// Redondear máximos para escalas legibles
⋮----
// Generar SVG
⋮----
// Definir gradientes
⋮----
// 1. Dibujar líneas de cuadrícula horizontales (4 divisiones)
⋮----
// Etiquetas Y izquierda (Ingresos)
⋮----
// Etiquetas Y derecha (Trabajos)
⋮----
// Calcular puntos
⋮----
// 2. Dibujar área de Ingresos con gradiente
⋮----
showChartTooltip(idx, p)
⋮----
moveChartTooltip(idx)
⋮----
hideChartTooltip()
```

## File: src/renderer/css/styles.css
```css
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
.sidebar-brand h2 {
⋮----
.sidebar-toggle {
⋮----
.sidebar-toggle:hover {
⋮----
.sidebar-nav {
⋮----
.nav-item {
⋮----
.nav-item span {
⋮----
.nav-item:hover {
⋮----
.nav-item.active {
⋮----
.sidebar.is-collapsed {
⋮----
.sidebar.is-collapsed .sidebar-header {
⋮----
.sidebar.is-collapsed .sidebar-brand h2 {
⋮----
.sidebar.is-collapsed .sidebar-nav {
⋮----
.sidebar.is-collapsed .nav-item {
⋮----
.sidebar.is-collapsed .nav-item span {
⋮----
.main-content {
⋮----
.topbar {
⋮----
.topbar h1 {
⋮----
.view-container {
⋮----
.view {
⋮----
.view.active {
⋮----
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
.badge {
.badge.status-recibido { background: #eaf2ff; color: #175cd3; }
.badge.status-en-revisión { background: #fff1c7; color: #8a5a00; }
.badge.status-en-reparación { background: #d8ecff; color: #164f79; }
.badge.status-listo-para-entregar { background: #daf8e8; color: #077249; }
.badge.status-entregado { background: #c9f4da; color: #087443; }
.badge.status-en-garantía { background: #d1fae5; color: #065f46; }
.badge.status-cancelado { background: #fee2e2; color: #991b1b; }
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
.badge.badge-info    { background: #dbeafe; color: #1e40af; }
.badge.badge-warning { background: #fef3c7; color: #92400e; }
.badge.badge-error   { background: #fee2e2; color: #991b1b; }
.badge.badge-success { background: #d1fae5; color: #065f46; }
⋮----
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
.detail-summary-item strong {
⋮----
.detail-summary-meta {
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
.sidebar.is-collapsed .sidebar-brand h2,
⋮----
.evidence-toolbar .btn {
⋮----
.sales-toolbar .btn,
⋮----
.search-input,
⋮----
#view-dashboard .search-bar-container #search-input,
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
.dashboard-kpis-grid {
⋮----
.kpi-card {
⋮----
.kpi-card:hover {
⋮----
.kpi-icon {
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
.kpi-label {
⋮----
.kpi-value {
⋮----
.kpi-value.text-primary { color: var(--primary-color); }
.kpi-value.text-warning { color: var(--warning); }
.kpi-value.text-success { color: var(--success); }
⋮----
.kpi-subtext {
⋮----
.dashboard-row {
⋮----
.dashboard-col {
⋮----
.dashboard-col.col-7 {
⋮----
.dashboard-col.col-5 {
⋮----
.dashboard-col.col-12 {
⋮----
.chart-card {
⋮----
.chart-header {
⋮----
.chart-header-title h3 {
⋮----
.chart-header-title p {
⋮----
.chart-controls {
⋮----
.btn-chart-toggle {
⋮----
.btn-chart-toggle.active {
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
.bar-income { background-color: var(--primary-color); }
.bar-pending { background-color: var(--warning); }
.bar-active { background-color: var(--info); }
.bar-success { background-color: var(--success); }
.bar-accent { background-color: #8b5cf6; }
⋮----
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
.dashboard-table th {
⋮----
.dashboard-table tbody td {
⋮----
.btn-table-action {
⋮----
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
```
