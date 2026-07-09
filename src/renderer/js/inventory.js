export const inventoryMethods = {
    inventorySearchTimer: null,
    currentProduct: null,
    selectedSaleProduct: null,

    initInventory() {
        const tabCatalog = document.getElementById('tab-btn-catalog');
        const tabMobileServer = document.getElementById('tab-btn-mobile-server');
        const catalogSection = document.getElementById('inventory-catalog-section');
        const serverSection = document.getElementById('inventory-server-section');

        if (tabCatalog && tabMobileServer && catalogSection && serverSection) {
            tabCatalog.addEventListener('click', () => {
                tabCatalog.classList.add('active');
                tabMobileServer.classList.remove('active');
                catalogSection.style.display = 'block';
                serverSection.style.display = 'none';
            });

            tabMobileServer.addEventListener('click', async () => {
                tabMobileServer.classList.add('active');
                tabCatalog.classList.remove('active');
                catalogSection.style.display = 'none';
                serverSection.style.display = 'block';
                await this.updateInventoryServerStatus();
            });
        }

        const tabDetailQr = document.getElementById('tab-detail-qr');
        const tabDetailServer = document.getElementById('tab-detail-server');
        const detailQrContent = document.getElementById('detail-qr-tab-content');
        const detailServerContent = document.getElementById('detail-server-tab-content');

        if (tabDetailQr && tabDetailServer && detailQrContent && detailServerContent) {
            tabDetailQr.addEventListener('click', () => {
                tabDetailQr.classList.add('active');
                tabDetailServer.classList.remove('active');
                detailQrContent.style.display = 'block';
                detailServerContent.style.display = 'none';
            });

            tabDetailServer.addEventListener('click', async () => {
                tabDetailServer.classList.add('active');
                tabDetailQr.classList.remove('active');
                detailQrContent.style.display = 'none';
                detailServerContent.style.display = 'block';
                await this.updateInventoryServerStatus();
            });
        }

        const btnStartServer = document.getElementById('btn-start-inventory-server');
        if (btnStartServer) {
            btnStartServer.addEventListener('click', async () => {
                try {
                    const status = await window.api.inventoryServer.getStatus();
                    if (status.active) {
                        alert('El servidor de inventario móvil ya está activo y ejecutándose.');
                        await this.updateInventoryServerStatus();
                        return;
                    }
                    await window.api.inventoryServer.start();
                    await this.updateInventoryServerStatus();
                } catch (err) {
                    alert('Error al iniciar el servidor móvil: ' + err.message);
                }
            });
        }

        const btnStopServer = document.getElementById('btn-stop-inventory-server');
        if (btnStopServer) {
            btnStopServer.addEventListener('click', async () => {
                try {
                    await window.api.inventoryServer.stop();
                    await this.updateInventoryServerStatus();
                } catch (err) {
                    alert('Error al detener el servidor móvil: ' + err.message);
                }
            });
        }

        const btnDetailStart = document.getElementById('btn-detail-start-server');
        if (btnDetailStart) {
            btnDetailStart.addEventListener('click', async () => {
                try {
                    const status = await window.api.inventoryServer.getStatus();
                    if (status.active) {
                        alert('El servidor de inventario móvil ya está activo y ejecutándose.');
                        await this.updateInventoryServerStatus();
                        return;
                    }
                    await window.api.inventoryServer.start();
                    await this.updateInventoryServerStatus();
                } catch (err) {
                    alert('Error al iniciar el servidor móvil: ' + err.message);
                }
            });
        }

        const btnDetailStop = document.getElementById('btn-detail-stop-server');
        if (btnDetailStop) {
            btnDetailStop.addEventListener('click', async () => {
                try {
                    await window.api.inventoryServer.stop();
                    await this.updateInventoryServerStatus();
                } catch (err) {
                    alert('Error al detener el servidor móvil: ' + err.message);
                }
            });
        }

        const btnSegmentMain = document.getElementById('btn-segment-main');
        const btnSegmentProduct = document.getElementById('btn-segment-product');
        const mainQrContainer = document.getElementById('detail-server-main-qr-container');
        const productQrContainer = document.getElementById('detail-server-product-qr-container');

        if (btnSegmentMain && btnSegmentProduct && mainQrContainer && productQrContainer) {
            btnSegmentMain.addEventListener('click', () => {
                btnSegmentMain.classList.add('active');
                btnSegmentProduct.classList.remove('active');
                btnSegmentMain.style.background = 'var(--primary-color)';
                btnSegmentMain.style.color = 'white';
                btnSegmentProduct.style.background = 'transparent';
                btnSegmentProduct.style.color = 'var(--text-muted)';
                mainQrContainer.style.display = 'flex';
                productQrContainer.style.display = 'none';
            });

            btnSegmentProduct.addEventListener('click', () => {
                btnSegmentProduct.classList.add('active');
                btnSegmentMain.classList.remove('active');
                btnSegmentProduct.style.background = 'var(--primary-color)';
                btnSegmentProduct.style.color = 'white';
                btnSegmentMain.style.background = 'transparent';
                btnSegmentMain.style.color = 'var(--text-muted)';
                productQrContainer.style.display = 'flex';
                mainQrContainer.style.display = 'none';
            });
        }

        const tabAdjDirect = document.getElementById('tab-adj-direct');
        const tabAdjAudit = document.getElementById('tab-adj-audit');
        const adjDirectContent = document.getElementById('adj-direct-content');
        const adjAuditContent = document.getElementById('adj-audit-content');

        if (tabAdjDirect && tabAdjAudit && adjDirectContent && adjAuditContent) {
            tabAdjDirect.addEventListener('click', () => {
                tabAdjDirect.classList.add('active');
                tabAdjAudit.classList.remove('active');
                adjDirectContent.style.display = 'block';
                adjAuditContent.style.display = 'none';
            });

            tabAdjAudit.addEventListener('click', () => {
                tabAdjAudit.classList.add('active');
                tabAdjDirect.classList.remove('active');
                adjDirectContent.style.display = 'none';
                adjAuditContent.style.display = 'block';
                
                const digitalText = document.getElementById('audit-digital-qty');
                if (digitalText && this.currentProduct) {
                    digitalText.textContent = this.currentProduct.stock;
                }
            });
        }

        const auditPhysicalInput = document.getElementById('audit-physical-qty');
        if (auditPhysicalInput) {
            auditPhysicalInput.addEventListener('input', () => {
                const physicalVal = parseInt(auditPhysicalInput.value);
                const digitalVal = this.currentProduct ? this.currentProduct.stock : 0;
                const diffInput = document.getElementById('audit-diff-qty');
                
                if (isNaN(physicalVal)) {
                    diffInput.value = '--';
                    diffInput.style.color = 'var(--text-muted)';
                    return;
                }

                const diff = physicalVal - digitalVal;
                if (diff === 0) {
                    diffInput.value = 'Sin diferencia (0)';
                    diffInput.style.color = 'var(--success)';
                } else if (diff > 0) {
                    diffInput.value = `Sobrante (+${diff})`;
                    diffInput.style.color = 'var(--success)';
                } else {
                    diffInput.value = `Faltante (${diff})`;
                    diffInput.style.color = 'var(--danger)';
                }
            });
        }

        const btnSaveAudit = document.getElementById('btn-save-audit-adjustment');
        if (btnSaveAudit) {
            btnSaveAudit.addEventListener('click', async () => {
                if (!this.currentProduct) return;
                
                const physicalInput = document.getElementById('audit-physical-qty');
                const conceptInput = document.getElementById('audit-product-concept');
                
                const physicalVal = parseInt(physicalInput.value);
                const digitalVal = this.currentProduct.stock;
                const concept = conceptInput.value.trim() || 'Ajuste por auditoría física';

                if (isNaN(physicalVal) || physicalVal < 0) {
                    alert('Por favor introduce una cantidad física válida (mayor o igual a 0).');
                    return;
                }

                const diff = physicalVal - digitalVal;
                if (diff === 0) {
                    alert('No hay diferencia de existencias a aplicar.');
                    return;
                }

                const type = diff > 0 ? 'Entrada' : 'Salida';
                const qty = Math.abs(diff);

                try {
                    await window.api.inventory.adjustStock(this.currentProduct.id, qty, type, concept);
                    alert('Ajuste de inventario por auditoría aplicado con éxito.');
                    
                    // Resetear inputs de la pestaña
                    physicalInput.value = '';
                    const diffInput = document.getElementById('audit-diff-qty');
                    if (diffInput) {
                        diffInput.value = '--';
                        diffInput.style.color = 'var(--text-muted)';
                    }
                    
                    // Volver al ajuste directo por defecto y recargar datos
                    await this.loadProductDetail(this.currentProduct.id);
                } catch (err) {
                    alert('Error al aplicar el ajuste: ' + err.message);
                }
            });
        }


        // Eventos para cerrar el modal de QR Web
        const webQrModal = document.getElementById('product-web-qr-modal');
        const closeWebQrModal = () => {
            if (webQrModal) webQrModal.setAttribute('hidden', '');
        };

        const btnCloseWebQrBackdrop = document.getElementById('btn-close-product-qr-modal-backdrop');
        if (btnCloseWebQrBackdrop) btnCloseWebQrBackdrop.addEventListener('click', closeWebQrModal);

        const btnCloseWebQrX = document.getElementById('btn-close-product-qr-modal-x');
        if (btnCloseWebQrX) btnCloseWebQrX.addEventListener('click', closeWebQrModal);

        const btnCloseWebQrBtn = document.getElementById('btn-close-product-qr-modal');
        if (btnCloseWebQrBtn) btnCloseWebQrBtn.addEventListener('click', closeWebQrModal);
    },

    scheduleInventorySearch(delay = 250) {
        clearTimeout(this.inventorySearchTimer);
        this.inventorySearchTimer = setTimeout(() => {
            this.loadInventory().catch(() => {});
        }, delay);
    },

    async loadInventory() {
        const searchInput = document.getElementById('inventory-search-input');
        const categoryFilter = document.getElementById('inventory-category-filter');
        const stockFilter = document.getElementById('inventory-stock-filter');

        const filters = {
            search: searchInput ? searchInput.value : '',
            category: categoryFilter ? categoryFilter.value : '',
            stockAlert: stockFilter ? stockFilter.value : ''
        };

        try {
            const products = await window.api.inventory.list(filters);
            const tbody = document.getElementById('inventory-tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            if (products.length === 0) {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px 0;">
                        <i class="fa-solid fa-box-open" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
                        No se encontraron productos en el inventario.
                    </td>
                `;
                tbody.appendChild(tr);
                return;
            }

            products.forEach(product => {
                const tr = document.createElement('tr');
                
                // Determinar badge de existencia
                let stockBadgeClass = 'badge status-inventory-ok';
                let stockLabel = String(product.stock);

                if (product.stock === 0) {
                    stockBadgeClass = 'badge status-inventory-out';
                    stockLabel = 'Agotado';
                } else if (product.stock <= product.min_stock) {
                    stockBadgeClass = 'badge status-inventory-low';
                    stockLabel = `${product.stock} (Bajo)`;
                }

                tr.innerHTML = `
                    <td><button class="btn-link-code" onclick="app.showProductWebQr('${product.code}', event)" title="Ver QR Web"><strong>${product.code}</strong></button></td>
                    <td>${product.name}</td>
                    <td>${product.category}</td>
                    <td>${product.location || '--'}</td>
                    <td><span class="${stockBadgeClass}">${stockLabel}</span></td>
                    <td>$${this.formatMoney(product.cost_price)}</td>
                    <td>$${this.formatMoney(product.sale_price)}</td>
                    <td>
                        <button class="btn btn-sm btn-secondary" onclick="app.loadProductDetail(${product.id})" title="Ver detalle"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-sm btn-success" onclick="app.addProductToSale(${product.id})" title="Vender / Agregar a venta" style="margin-left: 4px;"><i class="fa-solid fa-cart-plus"></i></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } catch (e) {
            console.error('Error al cargar inventario:', e);
            alert('No se pudo cargar el inventario.');
        }
    },

    async saveProduct(event) {
        if (event) event.preventDefault();

        const id = document.getElementById('form-product-id').value;
        const name = document.getElementById('f-product-name').value;
        const code = document.getElementById('f-product-code').value;
        const category = document.getElementById('f-product-category').value;
        const location = document.getElementById('f-product-location').value;
        const stock = parseFloat(document.getElementById('f-product-stock').value) || 0;
        const minStock = parseFloat(document.getElementById('f-product-min-stock').value) || 0;
        const costPrice = parseFloat(document.getElementById('f-product-cost-price').value) || 0;
        const salePrice = parseFloat(document.getElementById('f-product-sale-price').value) || 0;
        const description = document.getElementById('f-product-description').value;

        const data = {
            name,
            code,
            category,
            location,
            stock,
            min_stock: minStock,
            cost_price: costPrice,
            sale_price: salePrice,
            description
        };

        try {
            if (id) {
                await window.api.inventory.update(parseInt(id), data);
            } else {
                await window.api.inventory.create(data);
            }
            
            // Limpiar formulario y volver al listado
            const form = document.getElementById('product-form');
            if (form) form.reset();
            this.showView('inventory');
        } catch (e) {
            alert('Error al guardar producto: ' + e.message);
        }
    },

    async loadProductDetail(id) {
        try {
            const product = await window.api.inventory.get(id);
            if (!product) {
                alert('No se encontró el producto.');
                return;
            }

            this.currentProduct = product;
            
            // Llenar campos de texto
            document.getElementById('d-product-code').textContent = product.code;
            document.getElementById('d-product-name').textContent = product.name;
            document.getElementById('d-product-category').textContent = product.category;
            document.getElementById('d-product-location').textContent = product.location || 'Sin ubicación registrada';
            document.getElementById('d-product-description').textContent = product.description || 'Sin descripción';
            document.getElementById('d-product-created-at').textContent = this.formatDateTimeShort(product.created_at);
            
            document.getElementById('d-product-stock').textContent = product.stock;
            document.getElementById('d-product-min-stock').textContent = product.min_stock;
            document.getElementById('d-product-cost-price').textContent = this.formatMoney(product.cost_price);
            document.getElementById('d-product-sale-price').textContent = this.formatMoney(product.sale_price);

            // Calcular y poblar valor de inventario y margen de ganancia
            const inventoryValue = (product.stock || 0) * (product.cost_price || 0);
            let profitMargin = 0;
            if (product.cost_price && product.cost_price > 0) {
                profitMargin = Math.floor(((product.sale_price - product.cost_price) / product.cost_price) * 100);
            }
            
            const invValEl = document.getElementById('d-product-inventory-value');
            if (invValEl) {
                invValEl.textContent = this.formatMoney(inventoryValue);
            }
            const marginEl = document.getElementById('d-product-profit-margin');
            if (marginEl) {
                marginEl.textContent = profitMargin;
            }

            // Determinar badge de existencia en detalle
            const badge = document.getElementById('d-product-stock-badge');
            if (badge) {
                if (product.stock === 0) {
                    badge.textContent = 'Sin Existencias';
                    badge.className = 'badge status-inventory-out';
                } else if (product.stock <= product.min_stock) {
                    badge.textContent = 'Existencia Baja';
                    badge.className = 'badge status-inventory-low';
                } else {
                    badge.textContent = 'Stock OK';
                    badge.className = 'badge status-inventory-ok';
                }
            }

            // Limpiar formulario de ajuste de stock
            document.getElementById('adj-product-qty').value = '';
            document.getElementById('adj-product-concept').value = '';
            document.getElementById('adj-product-type').value = 'Entrada';

            // Restablecer pestaña de ajuste de stock y limpiar inputs
            const tabAdjDirect = document.getElementById('tab-adj-direct');
            const tabAdjAudit = document.getElementById('tab-adj-audit');
            const adjDirectContent = document.getElementById('adj-direct-content');
            const adjAuditContent = document.getElementById('adj-audit-content');
            if (tabAdjDirect && tabAdjAudit && adjDirectContent && adjAuditContent) {
                tabAdjDirect.classList.add('active');
                tabAdjAudit.classList.remove('active');
                adjDirectContent.style.display = 'block';
                adjAuditContent.style.display = 'none';
            }
            
            const auditDigitalQty = document.getElementById('audit-digital-qty');
            if (auditDigitalQty) {
                auditDigitalQty.textContent = product.stock;
            }
            
            const physicalInput = document.getElementById('audit-physical-qty');
            if (physicalInput) physicalInput.value = '';
            const diffInput = document.getElementById('audit-diff-qty');
            if (diffInput) {
                diffInput.value = '--';
                diffInput.style.color = 'var(--text-muted)';
            }
            const auditConceptInput = document.getElementById('audit-product-concept');
            if (auditConceptInput) {
                auditConceptInput.value = 'Ajuste por auditoría física de stock';
            }

            // Generar código QR
            const qrImage = document.getElementById('product-qr-image');
            const qrPlaceholder = document.getElementById('product-qr-placeholder');
            
            if (qrImage && qrPlaceholder) {
                qrImage.style.display = 'none';
                qrPlaceholder.style.display = 'block';
                qrPlaceholder.textContent = 'Generando QR...';

                try {
                    const qrDataUrl = await window.api.qr.generateGeneric(product.code);
                    if (qrDataUrl) {
                        qrImage.src = qrDataUrl;
                        qrImage.style.display = 'block';
                        qrPlaceholder.style.display = 'none';
                    } else {
                        qrPlaceholder.textContent = 'No se pudo generar el QR';
                    }
                } catch (err) {
                    qrPlaceholder.textContent = 'Error al generar QR';
                }
            }

            // Cargar historial de movimientos
            await this.loadProductMovements(product.id);

            // Restablecer pestaña por defecto (Código QR)
            const tabDetailQr = document.getElementById('tab-detail-qr');
            const tabDetailServer = document.getElementById('tab-detail-server');
            const detailQrContent = document.getElementById('detail-qr-tab-content');
            const detailServerContent = document.getElementById('detail-server-tab-content');
            if (tabDetailQr && tabDetailServer && detailQrContent && detailServerContent) {
                tabDetailQr.classList.add('active');
                tabDetailServer.classList.remove('active');
                detailQrContent.style.display = 'block';
                detailServerContent.style.display = 'none';
            }
            this.resetServerQrSegment();

            // Mostrar vista
            this.showView('product-detail');
        } catch (e) {
            console.error('Error al cargar detalle de producto:', e);
            alert('No se pudo cargar el detalle del producto.');
        }
    },

    async loadProductMovements(productId) {
        try {
            const movements = await window.api.inventory.getMovements(productId);
            const tbody = document.getElementById('product-movements-tbody');
            if (!tbody) return;

            tbody.innerHTML = '';

            if (movements.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 15px;">
                            Sin movimientos de existencias registrados.
                        </td>
                    </tr>
                `;
                return;
            }

            movements.forEach(mv => {
                const tr = document.createElement('tr');
                const isEntrada = mv.type === 'Entrada';
                const typeClass = isEntrada ? 'badge status-listo-para-entregar' : 'badge status-cancelado';
                const qtyPrefix = isEntrada ? '+' : '-';

                tr.innerHTML = `
                    <td>${this.formatDateTimeShort(mv.created_at)}</td>
                    <td><span class="${typeClass}">${mv.type}</span></td>
                    <td><strong>${qtyPrefix}${mv.quantity}</strong></td>
                    <td>${mv.concept || '--'}</td>
                `;
                tbody.appendChild(tr);
            });
        } catch (e) {
            console.error(e);
        }
    },

    async applyStockAdjustment() {
        if (!this.currentProduct) return;

        const qtyInput = document.getElementById('adj-product-qty');
        const typeInput = document.getElementById('adj-product-type');
        const conceptInput = document.getElementById('adj-product-concept');

        const qty = parseFloat(qtyInput.value);
        const type = typeInput.value;
        const concept = conceptInput.value;

        if (!qty || qty <= 0) {
            alert('Ingresa una cantidad válida mayor a cero.');
            return;
        }

        if (type === 'Salida' && this.currentProduct.stock - qty < 0) {
            alert(`No puedes retirar más de las existencias actuales (${this.currentProduct.stock}).`);
            return;
        }

        try {
            await window.api.inventory.adjustStock(this.currentProduct.id, qty, type, concept);
            // Recargar detalles
            await this.loadProductDetail(this.currentProduct.id);
        } catch (e) {
            alert('No se pudo aplicar el ajuste: ' + e.message);
        }
    },

    editProduct(product) {
        document.getElementById('form-product-id').value = product.id;
        document.getElementById('f-product-name').value = product.name;
        document.getElementById('f-product-code').value = product.code;
        document.getElementById('f-product-category').value = product.category;
        document.getElementById('f-product-location').value = product.location || '';
        document.getElementById('f-product-min-stock').value = product.min_stock;
        document.getElementById('f-product-cost-price').value = product.cost_price;
        document.getElementById('f-product-sale-price').value = product.sale_price;
        document.getElementById('f-product-description').value = product.description || '';

        // Asegurar que el campo de Código/SKU esté habilitado para edición
        const codeField = document.getElementById('f-product-code');
        if (codeField) {
            codeField.disabled = false;
        }

        // Durante la edición, el stock inicial está inhabilitado (se debe hacer por ajuste en detalle)
        const stockField = document.getElementById('f-product-stock');
        const stockFieldLabel = document.getElementById('lbl-product-stock');
        if (stockField) {
            stockField.value = product.stock;
            stockField.disabled = true;
            if (stockFieldLabel) stockFieldLabel.textContent = 'Existencia Actual (Modificable en Detalle)';
        }

        const pageTitle = document.getElementById('page-title');
        if (pageTitle) pageTitle.textContent = 'Editar Producto';

        this.showView('product-form');
    },

    newProduct() {
        const form = document.getElementById('product-form');
        if (form) form.reset();
        document.getElementById('form-product-id').value = '';

        // Asegurar que el campo de Código/SKU esté habilitado
        const codeField = document.getElementById('f-product-code');
        if (codeField) {
            codeField.disabled = false;
        }

        // Habilitar el stock inicial al crear producto nuevo
        const stockField = document.getElementById('f-product-stock');
        const stockFieldLabel = document.getElementById('lbl-product-stock');
        if (stockField) {
            stockField.disabled = false;
            stockField.value = '0';
            if (stockFieldLabel) stockFieldLabel.textContent = 'Existencia Inicial';
        }

        const pageTitle = document.getElementById('page-title');
        if (pageTitle) pageTitle.textContent = 'Nuevo Producto';

        this.showView('product-form');
    },

    async deleteCurrentProduct() {
        if (!this.currentProduct) return;

        if (confirm(`¿Seguro que deseas eliminar "${this.currentProduct.name}"? Esta acción borrará también su historial de movimientos.`)) {
            try {
                await window.api.inventory.delete(this.currentProduct.id);
                this.showView('inventory');
            } catch (e) {
                alert('Error al eliminar producto: ' + e.message);
            }
        }
    },

    printProductQr() {
        if (!this.currentProduct) return;
        const qrImgSrc = document.getElementById('product-qr-image').src;
        if (!qrImgSrc || qrImgSrc.includes('placeholder')) {
            alert('El código QR aún no se ha generado.');
            return;
        }

        const printWindow = window.open('', '_blank', 'width=300,height=350');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Etiqueta ${this.currentProduct.code}</title>
                <style>
                    body {
                        font-family: 'Helvetica Neue', Arial, sans-serif;
                        text-align: center;
                        padding: 10px;
                        margin: 0;
                        color: #111;
                    }
                    .label-card {
                        border: 1px dashed #ccc;
                        padding: 12px;
                        border-radius: 8px;
                        display: inline-block;
                        background: #fff;
                    }
                    h2 {
                        margin: 0 0 2px 0;
                        font-size: 16px;
                        font-weight: bold;
                        letter-spacing: 0.5px;
                    }
                    .name {
                        margin: 2px 0 10px 0;
                        font-size: 11px;
                        color: #555;
                        max-width: 180px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        display: inline-block;
                    }
                    img {
                        width: 140px;
                        height: 140px;
                        display: block;
                        margin: 0 auto;
                    }
                </style>
            </head>
            <body onload="setTimeout(() => { window.print(); setTimeout(() => { window.close(); }, 150); }, 300);">
                <div class="label-card">
                    <h2>${this.currentProduct.code}</h2>
                    <span class="name">${this.currentProduct.name}</span>
                    <img src="${qrImgSrc}" />
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
    },

    // Integración de Autocompletado en Ventas (Caja)
    setupSalesAutocomplete() {
        const input = document.getElementById('sale-item-description');
        const list = document.getElementById('sale-autocomplete-list');
        if (!input || !list) return;

        // Limpiar estado cuando se edita a mano
        input.addEventListener('input', async () => {
            const query = input.value.trim();
            this.selectedSaleProduct = null;
            input.removeAttribute('data-product-id');

            if (!query || query.length < 2) {
                list.hidden = true;
                return;
            }

            try {
                const suggestions = await window.api.inventory.list({ search: query });
                if (suggestions.length === 0) {
                    list.hidden = true;
                    return;
                }

                list.innerHTML = '';
                list.hidden = false;

                suggestions.slice(0, 5).forEach(product => {
                    const div = document.createElement('div');
                    div.className = 'autocomplete-suggestion-item';
                    
                    let stockText = `Stock: ${product.stock}`;
                    let stockClass = 'stock-ok';
                    if (product.stock === 0) {
                        stockText = 'Agotado';
                        stockClass = 'stock-out';
                    } else if (product.stock <= product.min_stock) {
                        stockText = `Stock Bajo: ${product.stock}`;
                        stockClass = 'stock-low';
                    }

                    div.innerHTML = `
                        <div class="suggestion-main">
                            <span class="suggestion-code">${product.code}</span>
                            <span class="suggestion-name">${product.name}</span>
                        </div>
                        <div class="suggestion-details">
                            <span class="suggestion-stock ${stockClass}">${stockText}</span>
                            <span class="suggestion-price">$${product.sale_price.toFixed(2)}</span>
                        </div>
                    `;

                    div.addEventListener('click', () => {
                        input.value = product.name;
                        input.setAttribute('data-product-id', product.id);
                        this.selectedSaleProduct = product;

                        // Autofill precio
                        const priceInput = document.getElementById('sale-item-price');
                        if (priceInput) {
                            priceInput.value = product.sale_price;
                        }

                        // Enfocar cantidad
                        const qtyInput = document.getElementById('sale-item-quantity');
                        if (qtyInput) {
                            qtyInput.value = 1;
                            qtyInput.focus();
                            qtyInput.select();
                        }

                        list.hidden = true;
                    });

                    list.appendChild(div);
                });
            } catch (err) {
                console.error('Error al autocompletar:', err);
            }
        });

        // Ocultar al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (e.target !== input && e.target !== list && !list.contains(e.target)) {
                list.hidden = true;
            }
        });
    },

    async addProductToSale(productId) {
        try {
            const product = await window.api.inventory.get(productId);
            if (!product) return;

            // Redirigir al formulario de nueva venta
            this.showView('sale-form');

            // Pre-llenar el formulario de conceptos
            const descInput = document.getElementById('sale-item-description');
            const priceInput = document.getElementById('sale-item-price');
            const qtyInput = document.getElementById('sale-item-quantity');

            if (descInput) {
                descInput.value = product.name;
                descInput.setAttribute('data-product-id', product.id);
                this.selectedSaleProduct = product;
            }
            if (priceInput) {
                priceInput.value = product.sale_price;
            }
            if (qtyInput) {
                qtyInput.value = 1;
                qtyInput.focus();
                qtyInput.select();
            }
        } catch (err) {
            console.error('Error al agregar producto a la venta:', err);
        }
    },

    async updateInventoryServerStatus() {
        try {
            const status = await window.api.inventoryServer.getStatus();
            
            // Elementos de la pestaña de inventario general
            const statusText = document.getElementById('inventory-server-status-text');
            const urlBlock = document.getElementById('inventory-server-url-block');
            const urlText = document.getElementById('inventory-server-url');
            const qrWrapper = document.getElementById('inventory-server-qr-wrapper');
            const qrImage = document.getElementById('inventory-server-qr-image');
            const btnStart = document.getElementById('btn-start-inventory-server');
            const btnStop = document.getElementById('btn-stop-inventory-server');
            const warningBlock = document.getElementById('inventory-server-warning');

            // Elementos de la pestaña de detalle de producto
            const detailStatusText = document.getElementById('detail-server-status-text');
            const detailUrlBlock = document.getElementById('detail-server-url-block');
            const detailUrlText = document.getElementById('detail-server-url');
            const detailQrWrapper = document.getElementById('detail-server-qr-wrapper');
            const detailQrImage = document.getElementById('detail-server-qr-image');
            const btnDetailStart = document.getElementById('btn-detail-start-server');
            const btnDetailStop = document.getElementById('btn-detail-stop-server');
            const detailWarningBlock = document.getElementById('detail-server-warning');

            let qrDataUrl = '';
            let productQrDataUrl = '';
            if (status.active) {
                try {
                    qrDataUrl = await window.api.qr.generateGeneric(status.baseUrl);
                } catch (e) {
                    console.error('Error generando QR del servidor:', e);
                }

                if (this.currentProduct && this.currentProduct.code) {
                    try {
                        productQrDataUrl = await window.api.qr.generateGeneric(`${status.baseUrl}/sku/${encodeURIComponent(this.currentProduct.code)}`);
                    } catch (e) {
                        console.error('Error generando QR de producto para servidor:', e);
                    }
                }
            }

            // Actualizar sección del catálogo general
            if (statusText) {
                if (status.active) {
                    statusText.textContent = 'Activo';
                    statusText.className = 'badge status-listo-para-entregar';
                    if (urlBlock) urlBlock.style.display = 'flex';
                    if (urlText) urlText.textContent = status.baseUrl;
                    if (qrImage && qrDataUrl) qrImage.src = qrDataUrl;
                    if (qrWrapper) qrWrapper.style.display = 'flex';
                    if (btnStart) btnStart.style.display = 'none';
                    if (btnStop) btnStop.style.display = 'block';

                    if (status.localIp === '127.0.0.1' || status.localIp === 'localhost') {
                        if (warningBlock) {
                            warningBlock.textContent = 'La app no detectó una IP local de red. Revisa WiFi, adaptador de red y firewall de Windows.';
                            warningBlock.style.display = 'block';
                        }
                    } else {
                        if (warningBlock) warningBlock.style.display = 'none';
                    }
                } else {
                    statusText.textContent = 'Inactivo';
                    statusText.className = 'badge status-cancelado';
                    if (urlBlock) urlBlock.style.display = 'none';
                    if (qrWrapper) qrWrapper.style.display = 'none';
                    if (btnStart) btnStart.style.display = 'block';
                    if (btnStop) btnStop.style.display = 'none';
                    if (warningBlock) warningBlock.style.display = 'none';
                }
            }

            // Actualizar sección de detalles de producto
            if (detailStatusText) {
                if (status.active) {
                    detailStatusText.textContent = 'Activo';
                    detailStatusText.className = 'badge status-listo-para-entregar';
                    if (detailUrlBlock) detailUrlBlock.style.display = 'flex';
                    if (detailUrlText) detailUrlText.textContent = status.baseUrl;
                    if (detailQrImage && qrDataUrl) detailQrImage.src = qrDataUrl;
                    
                    // Mostrar/Ocultar y asignar el QR del producto específico
                    const prodQrImage = document.getElementById('detail-server-product-qr-image');
                    const segmentedControl = document.getElementById('detail-server-segmented-control');
                    if (prodQrImage) {
                        if (productQrDataUrl) {
                            prodQrImage.src = productQrDataUrl;
                            if (segmentedControl) segmentedControl.style.display = 'flex';
                        } else {
                            if (segmentedControl) segmentedControl.style.display = 'none';
                        }
                    }

                    if (detailQrWrapper) detailQrWrapper.style.display = 'flex';
                    if (btnDetailStart) btnDetailStart.style.display = 'none';
                    if (btnDetailStop) btnDetailStop.style.display = 'block';

                    if (status.localIp === '127.0.0.1' || status.localIp === 'localhost') {
                        if (detailWarningBlock) {
                            detailWarningBlock.textContent = 'La app no detectó una IP local de red. Revisa WiFi, adaptador de red y firewall de Windows.';
                            detailWarningBlock.style.display = 'block';
                        }
                    } else {
                        if (detailWarningBlock) detailWarningBlock.style.display = 'none';
                    }
                } else {
                    detailStatusText.textContent = 'Inactivo';
                    detailStatusText.className = 'badge status-cancelado';
                    if (detailUrlBlock) detailUrlBlock.style.display = 'none';
                    if (detailQrWrapper) detailQrWrapper.style.display = 'none';
                    if (btnDetailStart) btnDetailStart.style.display = 'block';
                    if (btnDetailStop) btnDetailStop.style.display = 'none';
                    if (detailWarningBlock) detailWarningBlock.style.display = 'none';
                }
            }
        } catch (e) {
            console.error('Error al actualizar estado de servidor:', e);
        }
    },

    resetServerQrSegment() {
        const btnSegmentMain = document.getElementById('btn-segment-main');
        const btnSegmentProduct = document.getElementById('btn-segment-product');
        const mainQrContainer = document.getElementById('detail-server-main-qr-container');
        const productQrContainer = document.getElementById('detail-server-product-qr-container');

        if (btnSegmentMain && btnSegmentProduct && mainQrContainer && productQrContainer) {
            btnSegmentMain.classList.add('active');
            btnSegmentProduct.classList.remove('active');
            btnSegmentMain.style.background = 'var(--primary-color)';
            btnSegmentMain.style.color = 'white';
            btnSegmentProduct.style.background = 'transparent';
            btnSegmentProduct.style.color = 'var(--text-muted)';
            mainQrContainer.style.display = 'flex';
            productQrContainer.style.display = 'none';
        }
    },


    async showProductWebQr(productCode, event) {
        if (event) {
            event.stopPropagation();
            event.preventDefault();
        }

        try {
            // Obtener el producto para saber su nombre y confirmar existencia
            const products = await window.api.inventory.list({ search: productCode });
            const product = products.find(p => p.code === productCode);
            if (!product) {
                alert('No se encontró información del producto.');
                return;
            }

            // Obtener estado del servidor móvil
            let serverStatus = await window.api.inventoryServer.getStatus();
            
            // Si el servidor no está activo, intentar iniciarlo automáticamente
            const warningEl = document.getElementById('product-web-qr-status-warning');
            if (warningEl) {
                warningEl.style.display = 'none';
            }

            if (!serverStatus.active) {
                try {
                    serverStatus = await window.api.inventoryServer.start();
                    // Actualizar el estado en otros lados si corresponde
                    await this.updateInventoryServerStatus();
                } catch (startErr) {
                    console.error('No se pudo iniciar el servidor móvil automáticamente:', startErr);
                }
            }

            // Generar la URL y el QR
            let qrUrl = '';
            let qrDataUrl = '';
            
            if (serverStatus.active && serverStatus.baseUrl) {
                qrUrl = `${serverStatus.baseUrl}/sku/${encodeURIComponent(product.code)}`;
                qrDataUrl = await window.api.qr.generateGeneric(qrUrl);
                if (warningEl) {
                    warningEl.style.display = 'none';
                }
            } else {
                // Fallback si no está activo y falló el inicio
                const fallbackIp = serverStatus.localIp || '127.0.0.1';
                const fallbackPort = serverStatus.port || 3860;
                qrUrl = `http://${fallbackIp}:${fallbackPort}/sku/${encodeURIComponent(product.code)}`;
                qrDataUrl = await window.api.qr.generateGeneric(qrUrl);
                if (warningEl) {
                    warningEl.textContent = 'Aviso: El servidor móvil está INACTIVO. Inícialo en la pestaña de Servidor Móvil para abrir este enlace.';
                    warningEl.style.display = 'block';
                    warningEl.className = 'dev-warning status-cancelado';
                }
            }

            // Actualizar datos del modal
            document.getElementById('product-web-qr-image').src = qrDataUrl;
            document.getElementById('product-web-qr-code-text').textContent = product.code;
            document.getElementById('product-web-qr-name-text').textContent = product.name;
            
            const urlLink = document.getElementById('product-web-qr-url');
            if (urlLink) {
                urlLink.textContent = qrUrl;
                urlLink.href = qrUrl;
            }

            // Mostrar el modal quitando el atributo hidden
            const modal = document.getElementById('product-web-qr-modal');
            if (modal) {
                modal.removeAttribute('hidden');
            }

        } catch (err) {
            console.error('Error al mostrar QR web del producto:', err);
            alert('Error al generar el acceso web: ' + err.message);
        }
    }
};
