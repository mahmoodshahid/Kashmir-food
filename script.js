// Data Structure
let inventory = JSON.parse(localStorage.getItem('kf_inventory')) || [];
let sales = JSON.parse(localStorage.getItem('kf_sales')) || [];
let customers = JSON.parse(localStorage.getItem('kf_customers')) || [];

// DOM Elements
const clockEl = document.getElementById('clock');
const sidebar = document.getElementById('sidebar');
const openSidebarBtn = document.getElementById('open-sidebar');
const closeSidebarBtn = document.getElementById('close-sidebar');
const navItems = document.querySelectorAll('nav li');
const pages = document.querySelectorAll('.page');
const pageTitle = document.getElementById('page-title');

// Modals
const modalOverlay = document.getElementById('modal-overlay');
const itemModal = document.getElementById('item-modal');
const customerModal = document.getElementById('customer-modal');
const reportModal = document.getElementById('report-modal');
const reportResultModal = document.getElementById('report-result-modal');

// --- Navigation ---
navItems.forEach(item => {
    item.addEventListener('click', () => {
        const pageId = item.getAttribute('data-page');
        
        if (pageId === null && item.id === 'report-menu-item') {
            showModal(reportModal);
            return;
        }

        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        
        pages.forEach(p => p.classList.remove('active'));
        document.getElementById(`${pageId}-page`).classList.add('active');
        
        pageTitle.textContent = item.textContent.trim();
        if (window.innerWidth <= 768) sidebar.classList.remove('open');
        
        if (pageId === 'inventory') renderInventory();
        if (pageId === 'customers') renderCustomers();
        if (pageId === 'sales') renderSalesPage();
        if (pageId === 'dashboard') updateDashboard();
        if (pageId === 'ahmedabad') renderTurnPage('Ahmedabad');
        if (pageId === 'kanganpur') renderTurnPage('Kanganpur');
    });
});

openSidebarBtn.addEventListener('click', () => sidebar.classList.add('open'));
closeSidebarBtn.addEventListener('click', () => sidebar.classList.remove('open'));

// --- Clock ---
function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

// --- Inventory Logic ---
function renderInventory() {
    const list = document.getElementById('inventory-list');
    list.innerHTML = '';
    inventory.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>Rs. ${item.price}</td>
            <td>${item.stock}</td>
            <td>
                <button onclick="deleteItem(${index})" class="btn-secondary" style="background:#e74c3c"><i class="fas fa-trash"></i></button>
            </td>
        `;
        list.appendChild(tr);
    });
    localStorage.setItem('kf_inventory', JSON.stringify(inventory));
}

document.getElementById('add-item-btn').addEventListener('click', () => showModal(itemModal));
document.getElementById('cancel-item').addEventListener('click', hideModals);
document.getElementById('save-item').addEventListener('click', () => {
    const name = document.getElementById('item-name').value;
    const category = document.getElementById('item-category').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const stock = parseInt(document.getElementById('item-stock').value);

    if (name && price && stock >= 0) {
        inventory.push({ name, category, price, stock });
        renderInventory();
        hideModals();
        // Reset inputs
        document.getElementById('item-name').value = '';
        document.getElementById('item-category').value = '';
        document.getElementById('item-price').value = '';
        document.getElementById('item-stock').value = '';
    }
});

window.deleteItem = (index) => {
    inventory.splice(index, 1);
    renderInventory();
};

// --- Customer Logic ---
function renderCustomers() {
    const list = document.getElementById('customers-list');
    list.innerHTML = '';
    customers.forEach((customer, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.address}</td>
            <td>
                <button onclick="deleteCustomer(${index})" class="btn-secondary" style="background:#e74c3c"><i class="fas fa-trash"></i></button>
            </td>
        `;
        list.appendChild(tr);
    });
    localStorage.setItem('kf_customers', JSON.stringify(customers));
}

document.getElementById('add-customer-btn').addEventListener('click', () => showModal(customerModal));
document.getElementById('cancel-customer').addEventListener('click', hideModals);
document.getElementById('save-customer').addEventListener('click', () => {
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;

    if (name) {
        customers.push({ name, phone, address });
        renderCustomers();
        hideModals();
        // Reset inputs
        document.getElementById('customer-name').value = '';
        document.getElementById('customer-phone').value = '';
        document.getElementById('customer-address').value = '';
    }
});

window.deleteCustomer = (index) => {
    customers.splice(index, 1);
    renderCustomers();
};

// --- Sales Logic ---
function renderSalesPage() {
    const itemSelect = document.getElementById('sale-item-select');
    itemSelect.innerHTML = '<option value="">Select Item</option>';
    inventory.forEach((item, index) => {
        if (item.stock > 0) {
            itemSelect.innerHTML += `<option value="${index}">${item.name} (Stock: ${item.stock})</option>`;
        }
    });

    const customerSelect = document.getElementById('sale-customer-select');
    customerSelect.innerHTML = '<option value="Walk-in">Walk-in Customer</option>';
    customers.forEach(customer => {
        customerSelect.innerHTML += `<option value="${customer.name}">${customer.name}</option>`;
    });

    renderSalesList();
}

function renderSalesList() {
    const list = document.getElementById('sales-list');
    list.innerHTML = '';
    sales.slice().reverse().forEach(sale => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${sale.date}</td>
            <td>${sale.turn || 'General'}</td>
            <td>${sale.customer || 'Walk-in'}</td>
            <td>${sale.itemName}</td>
            <td>${sale.qty}</td>
            <td>Rs. ${sale.total}</td>
        `;
        list.appendChild(tr);
    });
    localStorage.setItem('kf_sales', JSON.stringify(sales));
}

document.getElementById('complete-sale-btn').addEventListener('click', () => {
    const itemIndex = document.getElementById('sale-item-select').value;
    const turn = document.getElementById('sale-turn-select').value;
    const customer = document.getElementById('sale-customer-select').value;
    const qty = parseInt(document.getElementById('sale-qty').value);

    if (itemIndex !== "" && qty > 0) {
        const item = inventory[itemIndex];
        if (item.stock >= qty) {
            const total = item.price * qty;
            const saleDate = new Date().toISOString().split('T')[0];
            
            sales.push({
                date: saleDate,
                turn: turn,
                customer: customer,
                itemName: item.name,
                qty: qty,
                total: total
            });
            
            item.stock -= qty;
            renderSalesPage();
            updateDashboard();
        } else {
            alert('Not enough stock!');
        }
    }
});

// --- Turn Pages Logic ---
function renderTurnPage(turnName) {
    const listId = `${turnName.toLowerCase()}-sales-list`;
    const totalId = `${turnName.toLowerCase()}-total`;
    const list = document.getElementById(listId);
    const totalEl = document.getElementById(totalId);
    
    const filteredSales = sales.filter(s => s.turn === turnName);
    const total = filteredSales.reduce((sum, s) => sum + s.total, 0);
    
    list.innerHTML = '';
    filteredSales.slice().reverse().forEach(sale => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${sale.date}</td>
            <td>${sale.customer || 'Walk-in'}</td>
            <td>${sale.itemName}</td>
            <td>${sale.qty}</td>
            <td>Rs. ${sale.total}</td>
        `;
        list.appendChild(tr);
    });
    
    totalEl.textContent = `Total: Rs. ${total}`;
}

function updateDashboard() {
    const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    const totalStock = inventory.reduce((sum, i) => sum + i.stock, 0);
    
    document.getElementById('total-sales').textContent = `Rs. ${totalSales}`;
    document.getElementById('total-stock').textContent = totalStock;
}

// --- Report Logic ---
document.getElementById('cancel-report').addEventListener('click', hideModals);
document.getElementById('generate-report-btn').addEventListener('click', () => {
    const date = document.getElementById('report-date').value;
    if (!date) return;

    const filteredSales = sales.filter(s => s.date === date);
    const total = filteredSales.reduce((sum, s) => sum + s.total, 0);
    
    let html = `<h4>Report for ${date}</h4><hr>`;
    if (filteredSales.length === 0) {
        html += '<p>No sales on this date.</p>';
    } else {
        html += '<ul>';
        filteredSales.forEach(s => {
            html += `<li>${s.itemName} x ${s.qty} = Rs. ${s.total}</li>`;
        });
        html += '</ul>';
        html += `<p><strong>Total: Rs. ${total}</strong></p>`;
    }

    document.getElementById('report-content').innerHTML = html;
    hideModals();
    showModal(reportResultModal);
});

document.getElementById('close-report-result').addEventListener('click', hideModals);

// --- Modal Helpers ---
function showModal(modal) {
    modalOverlay.classList.remove('hidden');
    itemModal.classList.add('hidden');
    customerModal.classList.add('hidden');
    reportModal.classList.add('hidden');
    reportResultModal.classList.add('hidden');
    modal.classList.remove('hidden');
}

function hideModals() {
    modalOverlay.classList.add('hidden');
}

// Init
updateDashboard();
