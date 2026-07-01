const STORAGE_KEY = 'eletricista-pro-state-v1';

const defaultState = {
  settings: {
    hourlyRate: 180,
    defaultMargin: 1.35
  },
  inventory: [
    { id: 1, name: 'Fio 2,5mm', stock: 40, cost: 6.8 },
    { id: 2, name: 'Disjuntor 20A', stock: 15, cost: 24.5 },
    { id: 3, name: 'Tomada 2P', stock: 25, cost: 12.3 }
  ],
  orders: [
    {
      id: 1001,
      client: 'Maria Souza',
      phone: '(11) 99999-1234',
      address: 'Rua das Flores, 120',
      serviceType: 'Reparo elétrico',
      date: '2026-07-10',
      priority: 'Alta',
      status: 'Agendado',
      laborCost: 260,
      materialCost: 54.4,
      discount: 0,
      total: 314.4,
      notes: 'Substituição de disjuntor e revisão geral.',
      materials: [
        { name: 'Fio 2,5mm', qty: 2, unitCost: 6.8 },
        { name: 'Disjuntor 20A', qty: 1, unitCost: 24.5 }
      ],
      createdAt: '2026-06-25T10:00:00.000Z'
    },
    {
      id: 1002,
      client: 'Carlos Nogueira',
      phone: '(11) 98888-4444',
      address: 'Av. Central, 500',
      serviceType: 'Instalação',
      date: '2026-07-15',
      priority: 'Média',
      status: 'Orçamento',
      laborCost: 180,
      materialCost: 24.6,
      discount: 10,
      total: 194.6,
      notes: 'Nova tomada em cozinha.',
      materials: [{ name: 'Tomada 2P', qty: 2, unitCost: 12.3 }],
      createdAt: '2026-06-26T08:30:00.000Z'
    }
  ]
};

let state = loadState();
let selectedMaterials = [];

function loadState() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (!savedState) return structuredClone(defaultState);

    const parsed = JSON.parse(savedState);
    return {
      settings: { ...defaultState.settings, ...(parsed.settings || {}) },
      inventory: Array.isArray(parsed.inventory) && parsed.inventory.length ? parsed.inventory : defaultState.inventory,
      orders: Array.isArray(parsed.orders) ? parsed.orders : defaultState.orders
    };
  } catch (error) {
    console.error('Não foi possível carregar os dados.', error);
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function render() {
  renderSummary();
  renderInventory();
  renderOrders();
  renderSelectedMaterials();
}

function renderSummary() {
  const summaryCards = document.getElementById('summary-cards');
  const pending = state.orders.filter((order) => ['Orçamento', 'Agendado'].includes(order.status)).length;
  const completedRevenue = state.orders
    .filter((order) => order.status === 'Concluído')
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
  const stockValue = state.inventory.reduce((sum, item) => sum + item.stock * item.cost, 0);

  summaryCards.innerHTML = `
    <article class="card">
      <h3>Agendamentos</h3>
      <strong>${state.orders.length}</strong>
    </article>
    <article class="card">
      <h3>Pendentes</h3>
      <strong>${pending}</strong>
    </article>
    <article class="card">
      <h3>Receita concluída</h3>
      <strong>${formatCurrency(completedRevenue)}</strong>
    </article>
    <article class="card">
      <h3>Valor em estoque</h3>
      <strong>${formatCurrency(stockValue)}</strong>
    </article>
  `;
}

function renderInventory() {
  const inventoryList = document.getElementById('inventory-list');
  const materialSelect = document.getElementById('material-select');

  if (!state.inventory.length) {
    inventoryList.innerHTML = '<div class="empty-state">Nenhum material cadastrado.</div>';
    materialSelect.innerHTML = '<option value="">Cadastre um item primeiro</option>';
    return;
  }

  inventoryList.innerHTML = state.inventory
    .map(
      (item) => `
        <article class="inventory-item">
          <h4>${item.name}</h4>
          <p>Estoque: ${item.stock}</p>
          <p>Custo: ${formatCurrency(item.cost)}</p>
          <p>Valor total: ${formatCurrency(item.stock * item.cost)}</p>
        </article>
      `
    )
    .join('');

  materialSelect.innerHTML = state.inventory
    .map((item) => `<option value="${item.id}">${item.name} — ${item.stock} em estoque</option>`)
    .join('');
}

function renderSelectedMaterials() {
  const list = document.getElementById('selected-materials-list');
  if (!selectedMaterials.length) {
    list.innerHTML = '<li class="empty-state">Nenhum material adicionado ainda.</li>';
    return;
  }

  list.innerHTML = selectedMaterials
    .map(
      (item) => `
        <li>
          <span>${item.name} × ${item.qty}</span>
          <button type="button" class="remove-btn" data-remove-material="${item.materialId}">Remover</button>
        </li>
      `
    )
    .join('');
}

function renderOrders() {
  const ordersList = document.getElementById('orders-list');

  if (!state.orders.length) {
    ordersList.innerHTML = '<div class="empty-state">Nenhum agendamento cadastrado.</div>';
    return;
  }

  ordersList.innerHTML = state.orders
    .map((order) => {
      const badgeClass = `badge-${order.status.toLowerCase().replace(/[^a-z]/g, '')}`;
      return `
        <article class="order-card">
          <div class="order-top">
            <div>
              <h3>${order.client}</h3>
              <div class="order-meta">
                <span>📞 ${order.phone}</span>
                <span>📍 ${order.address}</span>
                <span>🗓️ ${order.date}</span>
              </div>
            </div>
            <span class="badge ${badgeClass}">${order.status}</span>
          </div>

          <p><strong>Serviço:</strong> ${order.serviceType}</p>
          <p><strong>Prioridade:</strong> ${order.priority}</p>
          <p><strong>Observações:</strong> ${order.notes || 'Sem observações'}</p>

          <div class="order-meta">
            <span>Materiais: ${order.materials.map((material) => `${material.name} × ${material.qty}`).join(', ') || 'Nenhum'}</span>
          </div>

          <div class="order-total">Mão de obra: ${formatCurrency(order.laborCost)} • Materiais: ${formatCurrency(order.materialCost)} • Total: ${formatCurrency(order.total)}</div>

          <div class="order-actions">
            <select data-order-status="${order.id}">
              <option value="Orçamento" ${order.status === 'Orçamento' ? 'selected' : ''}>Orçamento</option>
              <option value="Agendado" ${order.status === 'Agendado' ? 'selected' : ''}>Agendado</option>
              <option value="Concluído" ${order.status === 'Concluído' ? 'selected' : ''}>Concluído</option>
              <option value="Cancelado" ${order.status === 'Cancelado' ? 'selected' : ''}>Cancelado</option>
            </select>
            <button class="primary-btn" type="button" data-update-status="${order.id}">Atualizar</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function addMaterialToSelection() {
  const select = document.getElementById('material-select');
  const qtyInput = document.getElementById('material-qty');
  const materialId = Number(select.value);
  const qty = Number(qtyInput.value) || 1;

  if (!materialId) {
    alert('Selecione um material antes de adicionar.');
    return;
  }

  const material = state.inventory.find((item) => item.id === materialId);
  if (!material) {
    alert('Material não encontrado.');
    return;
  }

  if (material.stock < qty) {
    alert(`Estoque insuficiente para ${material.name}.`);
    return;
  }

  const existing = selectedMaterials.find((item) => item.materialId === materialId);
  if (existing) {
    existing.qty += qty;
  } else {
    selectedMaterials.push({ materialId, name: material.name, qty, unitCost: material.cost });
  }

  renderSelectedMaterials();
  qtyInput.value = 1;
}

function handleOrderSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const laborCost = Number(formData.get('laborCost')) || 0;
  const discount = Number(formData.get('discount')) || 0;

  if (!selectedMaterials.length) {
    alert('Adicione pelo menos um material ao orçamento.');
    return;
  }

  for (const selected of selectedMaterials) {
    const material = state.inventory.find((item) => item.id === selected.materialId);
    if (!material || material.stock < selected.qty) {
      alert(`Estoque insuficiente para ${selected.name}.`);
      return;
    }
  }

  const materialCost = selectedMaterials.reduce((sum, item) => sum + item.qty * item.unitCost, 0);
  const total = Math.max(0, laborCost + materialCost - discount);

  const order = {
    id: Date.now(),
    client: String(formData.get('client')).trim(),
    phone: String(formData.get('phone')).trim(),
    address: String(formData.get('address')).trim(),
    serviceType: String(formData.get('serviceType')).trim(),
    date: String(formData.get('date')).trim(),
    priority: String(formData.get('priority')).trim(),
    status: 'Orçamento',
    laborCost,
    materialCost,
    discount,
    total,
    notes: String(formData.get('notes')).trim(),
    materials: selectedMaterials.map((item) => ({ name: item.name, qty: item.qty, unitCost: item.unitCost })),
    createdAt: new Date().toISOString()
  };

  state.inventory = state.inventory.map((item) => {
    const selected = selectedMaterials.find((entry) => entry.materialId === item.id);
    if (!selected) return item;
    return { ...item, stock: item.stock - selected.qty };
  });

  state.orders.unshift(order);
  saveState();
  form.reset();
  selectedMaterials = [];
  render();
  alert('Agendamento salvo com sucesso.');
}

function handleInventorySubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = String(form.name.value).trim();
  const stock = Number(form.stock.value) || 0;
  const cost = Number(form.cost.value) || 0;

  if (!name) {
    alert('Informe o nome do material.');
    return;
  }

  state.inventory.unshift({ id: Date.now(), name, stock, cost });
  saveState();
  form.reset();
  render();
}

function handleOrderStatusUpdate(event) {
  const button = event.target.closest('[data-update-status]');
  if (!button) return;

  const orderId = Number(button.getAttribute('data-update-status'));
  const select = document.querySelector(`[data-order-status="${orderId}"]`);
  if (!select) return;

  state.orders = state.orders.map((order) =>
    order.id === orderId ? { ...order, status: select.value } : order
  );

  saveState();
  render();
}

function handleRemoveMaterial(event) {
  const button = event.target.closest('[data-remove-material]');
  if (!button) return;

  const materialId = Number(button.getAttribute('data-remove-material'));
  selectedMaterials = selectedMaterials.filter((item) => item.materialId !== materialId);
  renderSelectedMaterials();
}

function bindEvents() {
  document.getElementById('order-form').addEventListener('submit', handleOrderSubmit);
  document.getElementById('inventory-form').addEventListener('submit', handleInventorySubmit);
  document.getElementById('add-material').addEventListener('click', addMaterialToSelection);
  document.getElementById('selected-materials-list').addEventListener('click', handleRemoveMaterial);
  document.getElementById('orders-list').addEventListener('click', handleOrderStatusUpdate);
}

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  render();
});
