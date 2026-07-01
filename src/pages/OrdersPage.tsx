import type { Order, OrderStatus } from '../types';

type Props = {
  orders: Order[];
  loading: boolean;
  filterStatus: 'Todos' | OrderStatus;
  search: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: 'Todos' | OrderStatus) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (order: Order) => void;
  onSubmit: (event: React.FormEvent) => void;
  orderForm: {
    client: string;
    phone: string;
    address: string;
    serviceType: string;
    date: string;
    priority: string;
    laborCost: number;
    discount: number;
    notes: string;
  };
  onFieldChange: (field: string, value: string | number) => void;
  editingOrderId: string | null;
  onCancelEdit: () => void;
  selectedMaterials: Array<{ materialId?: string; name: string; qty: number; unitCost: number; source?: 'estoque' | 'cliente' | 'externo'; origin?: string }>;
  materials: Array<{ id: string; name: string; stock: number; cost: number }>;
  selectedMaterialId: string;
  onSelectedMaterialChange: (value: string) => void;
  selectedQty: number;
  onSelectedQtyChange: (value: number) => void;
  selectedMaterialSource: 'estoque' | 'cliente' | 'externo';
  onSelectedMaterialSourceChange: (value: 'estoque' | 'cliente' | 'externo') => void;
  selectedMaterialOrigin: string;
  onSelectedMaterialOriginChange: (value: string) => void;
  onAddMaterial: () => void;
  onRemoveMaterial: (materialId?: string) => void;
  onSaveLabel: string;
  onSendWhatsApp?: (order: Order) => void;
  onConvertToServiceOrder?: (order: Order) => void;
  onExportPdf?: (order: Order) => void;
  quoteImageName?: string;
  onQuoteImageChange?: (file: File | null) => void;
  quoteImageUrl?: string;
  customers?: Array<{ id: string; name: string; phone: string; address: string }>;
  selectedCustomerId?: string;
  onCustomerSelectChange?: (value: string) => void;
};

const statusOptions: OrderStatus[] = ['Orçamento', 'Agendado', 'Ordem de Serviço', 'Finalizado', 'Concluído', 'Cancelado'];

function OrdersPage({
  orders,
  loading,
  filterStatus,
  search,
  onSearchChange,
  onFilterChange,
  onUpdateStatus,
  onEditOrder,
  onDeleteOrder,
  onSubmit,
  orderForm,
  onFieldChange,
  editingOrderId,
  onCancelEdit,
  selectedMaterials,
  materials,
  selectedMaterialId,
  onSelectedMaterialChange,
  selectedQty,
  onSelectedQtyChange,
  selectedMaterialSource,
  onSelectedMaterialSourceChange,
  selectedMaterialOrigin,
  onSelectedMaterialOriginChange,
  onAddMaterial,
  onRemoveMaterial,
  onSaveLabel,
  onSendWhatsApp,
  onConvertToServiceOrder,
  onExportPdf,
  quoteImageName,
  onQuoteImageChange,
  quoteImageUrl,
  customers = [],
  selectedCustomerId = '',
  onCustomerSelectChange
}: Props) {
  return (
    <div className="orders-layout">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>{editingOrderId ? 'Editar agendamento' : 'Novo agendamento'}</h2>
            <p>Crie ou ajuste orçamentos com materiais e custos.</p>
          </div>
          {editingOrderId ? <button className="secondary-btn" type="button" onClick={onCancelEdit}>Cancelar</button> : null}
        </div>
        <form className="grid-form" onSubmit={onSubmit}>
          <label>
            Cliente cadastrado
            <select value={selectedCustomerId} onChange={(event) => onCustomerSelectChange?.(event.target.value)}>
              <option value="">Novo cliente</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name} • {customer.phone}</option>
              ))}
            </select>
          </label>
          <label>
            Cliente
            <input value={orderForm.client} onChange={(event) => onFieldChange('client', event.target.value)} required />
          </label>
          <label>
            Telefone
            <input value={orderForm.phone} onChange={(event) => onFieldChange('phone', event.target.value)} required />
          </label>
          <label>
            Endereço
            <input value={orderForm.address} onChange={(event) => onFieldChange('address', event.target.value)} required />
          </label>
          <label>
            Serviço
            <select value={orderForm.serviceType} onChange={(event) => onFieldChange('serviceType', event.target.value)}>
              <option>Instalação</option>
              <option>Reparo elétrico</option>
              <option>Manutenção</option>
              <option>Quadro elétrico</option>
            </select>
          </label>
          <label>
            Data
            <input type="date" value={orderForm.date} onChange={(event) => onFieldChange('date', event.target.value)} required />
          </label>
          <label>
            Prioridade
            <select value={orderForm.priority} onChange={(event) => onFieldChange('priority', event.target.value)}>
              <option>Alta</option>
              <option>Média</option>
              <option>Baixa</option>
            </select>
          </label>
          <label className="full-width">
            Observações
            <textarea value={orderForm.notes} onChange={(event) => onFieldChange('notes', event.target.value)} rows={3} />
          </label>
          <label>
            Mão de obra
            <input type="number" min="0" step="0.01" value={orderForm.laborCost} onChange={(event) => onFieldChange('laborCost', Number(event.target.value))} />
          </label>
          <label>
            Desconto
            <input type="number" min="0" step="0.01" value={orderForm.discount} onChange={(event) => onFieldChange('discount', Number(event.target.value))} />
          </label>

          <div className="materials-box full-width">
            <div className="materials-row">
              <select value={selectedMaterialId} onChange={(event) => onSelectedMaterialChange(event.target.value)}>
                {materials.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} — {item.stock} em estoque</option>
                ))}
              </select>
              <input type="number" min="1" value={selectedQty} onChange={(event) => onSelectedQtyChange(Number(event.target.value) || 1)} />
              <select value={selectedMaterialSource} onChange={(event) => onSelectedMaterialSourceChange(event.target.value as 'estoque' | 'cliente' | 'externo')}>
                <option value="estoque">Do estoque</option>
                <option value="cliente">Cliente compra separado</option>
                <option value="externo">Externo / depósito</option>
              </select>
              <input value={selectedMaterialOrigin} onChange={(event) => onSelectedMaterialOriginChange(event.target.value)} placeholder="Fornecedor ou depósito" />
              <button type="button" className="secondary-btn" onClick={onAddMaterial}>Adicionar material</button>
            </div>
            <ul className="selected-materials">
              {selectedMaterials.map((item) => (
                <li key={`${item.materialId || item.name}-${item.qty}`}>
                  <span>{item.name} × {item.qty} • {item.source === 'cliente' ? 'Cliente compra separado' : item.source === 'externo' ? 'Externo' : 'Estoque'}{item.origin ? ` • ${item.origin}` : ''}</span>
                  <button type="button" className="remove-btn" onClick={() => onRemoveMaterial(item.materialId)}>Remover</button>
                </li>
              ))}
            </ul>
          </div>

          <label className="full-width upload-box">
            <span>Foto do orçamento</span>
            <input type="file" accept="image/*" onChange={(event) => onQuoteImageChange?.(event.target.files?.[0] ?? null)} />
            {quoteImageName ? <small>{quoteImageName}</small> : null}
            {quoteImageUrl ? <small>Foto já salva para este orçamento.</small> : null}
          </label>

          <button className="primary-btn full-width" type="submit">{onSaveLabel}</button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Lista de atendimentos</h2>
            <p>Filtre por status e pesquise por cliente.</p>
          </div>
        </div>
        <div className="filters-row">
          <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Buscar cliente ou endereço" />
          <select value={filterStatus} onChange={(event) => onFilterChange(event.target.value as 'Todos' | OrderStatus)}>
            <option value="Todos">Todos</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {loading ? <p>Carregando...</p> : orders.length === 0 ? <p className="empty-state">Nenhum atendimento encontrado.</p> : (
          <div className="orders-list">
            {orders.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-top">
                  <div>
                    <h3>{order.client}</h3>
                    <p>{order.serviceType} • {order.date}</p>
                  </div>
                  <span className={`badge badge-${order.status.toLowerCase().replace(/[^a-z]/g, '')}`}>{order.status}</span>
                </div>
                <p>{order.address}</p>
                <p>{order.notes || 'Sem observações'}</p>
                <div className="order-total">Total: {order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                <div className="order-actions">
                  <select value={order.status} onChange={(event) => onUpdateStatus(order.id, event.target.value as OrderStatus)}>
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <button className="secondary-btn" type="button" onClick={() => onEditOrder(order)}>Editar</button>
                  {onSendWhatsApp ? (
                    <button className="secondary-btn" type="button" onClick={() => onSendWhatsApp(order)} style={{ background: '#25D366', color: 'white', borderColor: '#25D366' }}>
                      Zap
                    </button>
                  ) : null}
                  {onExportPdf ? <button className="secondary-btn" type="button" onClick={() => onExportPdf(order)}>PDF</button> : null}
                  {onConvertToServiceOrder ? <button className="primary-btn" type="button" onClick={() => onConvertToServiceOrder(order)}>{order.status === 'Ordem de Serviço' || order.status === 'Finalizado' || order.status === 'Concluído' ? 'Finalizar serviço' : 'Ordem de serviço'}</button> : null}
                  <button className="remove-btn" type="button" onClick={() => onDeleteOrder(order)}>Excluir</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default OrdersPage;
