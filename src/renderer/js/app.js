const App = {
    currentOrder: null,

    init() {
        this.bindEvents();
        this.updateClock();
        setInterval(() => this.updateClock(), 60000);
        this.loadOrders();
    },

    bindEvents() {
        // Nav
        document.querySelectorAll('.nav-item').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.showView(e.currentTarget.dataset.view);
            });
        });

        // Search
        document.getElementById('btn-search').addEventListener('click', () => this.loadOrders());
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.loadOrders();
        });

        // Form
        document.getElementById('order-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveOrder();
        });

        // Detalle - Acciones
        document.getElementById('btn-d-pdf').addEventListener('click', async () => {
            if(this.currentOrder) {
                try {
                    await window.api.pdf.generate(this.currentOrder);
                } catch(e) {
                    alert('Error generando PDF: ' + e.message);
                }
            }
        });

        document.getElementById('btn-d-wa-received').addEventListener('click', () => {
            if(this.currentOrder) window.api.whatsapp.open(this.currentOrder, 'received');
        });

        document.getElementById('btn-d-wa-ready').addEventListener('click', () => {
            if(this.currentOrder) window.api.whatsapp.open(this.currentOrder, 'ready');
        });

        document.getElementById('btn-d-edit').addEventListener('click', () => {
            if(this.currentOrder) this.editOrder(this.currentOrder);
        });

        document.getElementById('btn-d-update-status').addEventListener('click', async () => {
            if(this.currentOrder) {
                const newStatus = document.getElementById('d-status-select').value;
                await window.api.orders.update(this.currentOrder.id, { status: newStatus });
                this.loadOrderDetail(this.currentOrder.id);
            }
        });

        document.getElementById('btn-d-deliver').addEventListener('click', async () => {
            if(this.currentOrder) {
                if(confirm('¿Seguro que deseas marcar este equipo como ENTREGADO? Se iniciará la garantía.')){
                    await window.api.orders.deliver(this.currentOrder.id);
                    this.loadOrderDetail(this.currentOrder.id);
                }
            }
        });

        document.getElementById('btn-add-evidence').addEventListener('click', async () => {
            if(this.currentOrder) {
                const type = document.getElementById('evidence-type-select').value;
                try {
                    await window.api.files.uploadEvidence(this.currentOrder.id, this.currentOrder.folio, type);
                    this.loadEvidence(this.currentOrder.id);
                } catch(e) {
                    if(e.message) alert(e.message);
                }
            }
        });
    },

    updateClock() {
        const now = new Date();
        document.getElementById('clock').textContent = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    },

    showView(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${viewId}`).classList.add('active');
        
        let title = 'Dashboard';
        if(viewId === 'order-form') {
            title = document.getElementById('form-order-id').value ? 'Editar Orden' : 'Nueva Orden';
        } else if(viewId === 'order-detail') {
            title = 'Detalle de Orden';
        }
        document.getElementById('page-title').textContent = title;

        if (viewId === 'order-form' && !document.getElementById('form-order-id').value) {
            document.getElementById('order-form').reset();
        }
    },

    getBadgeClass(status) {
        if(!status) return '';
        return 'status-' + status.toLowerCase().replace(/ /g, '-');
    },

    async loadOrders() {
        const search = document.getElementById('search-input').value;
        const status = document.getElementById('status-filter').value;
        
        const filters = {};
        if(search) filters.search = search;
        if(status) filters.status = status;

        const orders = await window.api.orders.list(filters);
        const tbody = document.getElementById('orders-tbody');
        tbody.innerHTML = '';

        orders.forEach(order => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${order.folio}</strong></td>
                <td>${order.customer_name}</td>
                <td>${order.device_brand} ${order.device_model}</td>
                <td><span class="badge ${this.getBadgeClass(order.status)}">${order.status}</span></td>
                <td><span class="badge warranty-${order.warranty_status === 'Vigente' ? 'vigente' : (order.warranty_status === 'Vencida' ? 'vencida' : 'sin')}">${order.warranty_status}</span></td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="app.loadOrderDetail(${order.id})"><i class="fa-solid fa-eye"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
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
            total_cost: parseFloat(document.getElementById('f-total_cost').value) || 0,
            advance_payment: parseFloat(document.getElementById('f-advance_payment').value) || 0,
            warranty_days: parseInt(document.getElementById('f-warranty_days').value) || 30
        };

        const id = document.getElementById('form-order-id').value;
        try {
            if (id) {
                await window.api.orders.update(parseInt(id), data);
            } else {
                await window.api.orders.create(data);
            }
            this.loadOrders();
            this.showView('dashboard');
            
            // Set nav active
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            document.querySelector('.nav-item[data-view="dashboard"]').classList.add('active');
        } catch(e) {
            alert('Error guardando la orden: ' + e.message);
        }
    },

    async loadOrderDetail(id) {
        try {
            const order = await window.api.orders.get(id);
            this.currentOrder = order;
            
            document.getElementById('d-folio').textContent = `Folio: ${order.folio}`;
            
            const badge = document.getElementById('d-status-badge');
            badge.textContent = order.status;
            badge.className = `badge ${this.getBadgeClass(order.status)}`;
            
            document.getElementById('d-customer').textContent = order.customer_name;
            document.getElementById('d-phone').textContent = order.customer_phone;
            document.getElementById('d-device').textContent = `${order.device_brand} ${order.device_model} (${order.device_type})`;
            document.getElementById('d-issue').textContent = order.reported_issue;
            document.getElementById('d-total').textContent = order.total_cost;
            document.getElementById('d-balance').textContent = order.remaining_balance;
            
            document.getElementById('d-status-select').value = order.status;

            if(order.status === 'Entregado') {
                document.getElementById('btn-d-deliver').style.display = 'none';
            } else {
                document.getElementById('btn-d-deliver').style.display = 'block';
            }

            this.showView('order-detail');
            this.loadEvidence(order.id);

        } catch (e) {
            alert('Error cargando la orden.');
        }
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
        document.getElementById('f-total_cost').value = order.total_cost;
        document.getElementById('f-advance_payment').value = order.advance_payment;
        document.getElementById('f-warranty_days').value = order.warranty_days;
        
        this.showView('order-form');
    },

    async loadEvidence(orderId) {
        const photos = await window.api.files.getEvidence(orderId);
        const gallery = document.getElementById('evidence-gallery');
        gallery.innerHTML = '';
        
        photos.forEach(photo => {
            const div = document.createElement('div');
            div.className = 'evidence-item';
            // Usando file:// protocol for local absolute path
            // In a real app we'd need webSecurity: false or custom protocol
            const safePath = photo.absolute_path.replace(/\\/g, '/');
            div.innerHTML = `
                <img src="file:///${safePath}" alt="${photo.type}">
                <div class="evidence-label">${photo.type.toUpperCase()}</div>
                <button class="evidence-delete" onclick="app.deleteEvidence(${photo.id}, event)"><i class="fa-solid fa-trash"></i></button>
            `;
            gallery.appendChild(div);
        });
    },

    async deleteEvidence(photoId, event) {
        event.stopPropagation();
        if(confirm('¿Eliminar esta evidencia?')) {
            await window.api.files.deleteEvidence(photoId);
            if(this.currentOrder) {
                this.loadEvidence(this.currentOrder.id);
            }
        }
    }
};

window.app = App; // Expose to global for onclick handlers
document.addEventListener('DOMContentLoaded', () => App.init());
