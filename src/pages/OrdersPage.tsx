import type { Order, OrderStatus } from '../types';
import OrderCard from '../components/OrderCard';

type Props = {
  orders: Order[];
  loading: boolean;
  filterStatus: 'Todos' | OrderStatus;
  filterDate: string;
  search: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: 'Todos' | OrderStatus) => void;
  onFilterDateChange: (value: string) => void;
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
  selectedMaterials: Array<{ materialId?: string; name: string; qty: number; unitCost: number; source?: 'estoque' | 'cliente' | 'externo'; origin?: string; showOnQuote?: boolean; photoUrl?: string }>;
  materials: Array<{ id: string; name: string; stock: number; cost: number }>;
  selectedMaterialId: string;
  onSelectedMaterialChange: (value: string) => void;
  selectedQty: number;
  onSelectedQtyChange: (value: number) => void;
  selectedMaterialSource: 'estoque' | 'cliente' | 'externo';
  onSelectedMaterialSourceChange: (value: 'estoque' | 'cliente' | 'externo') => void;
  selectedMaterialOrigin: string;
  onSelectedMaterialOriginChange: (value: string) => void;
  selectedMaterialPhoto?: File | null;
  onSelectedMaterialPhotoChange?: (file: File | null) => void;
  isAddingMaterial?: boolean;
  onAddMaterial: () => void;
  onRemoveMaterial: (materialId?: string) => void;
  onToggleShowOnQuote?: (materialId?: string) => void;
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

const statusOptions: OrderStatus[] = [
  'Visita Técnica', 'Orçamento', 'Ordem de Serviço', 'Finalizado', 'Concluído', 'Cancelado'
];

function OrdersPage({
  orders,
  loading,
  filterStatus,
  filterDate,
  search,
  onSearchChange,
  onFilterChange,
  onFilterDateChange,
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
  selectedMaterialPhoto,
  onSelectedMaterialPhotoChange,
  isAddingMaterial,
  onAddMaterial,
  onRemoveMaterial,
  onToggleShowOnQuote,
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
            <div className="materials-row" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <select 
                value={selectedMaterialSource} 
                onChange={(event) => onSelectedMaterialSourceChange(event.target.value as 'estoque' | 'cliente' | 'externo')}
                style={{ flex: '1 1 120px' }}
              >
                <option value="estoque">Do estoque</option>
                <option value="cliente">Cliente compra</option>
                <option value="externo">Externo</option>
              </select>
              
              <div style={{ flex: '2 1 200px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedMaterialSource === 'estoque' ? (
                  <select value={selectedMaterialId} onChange={(event) => onSelectedMaterialChange(event.target.value)}>
                    {materials.map((item) => (
                      <option key={item.id} value={item.id}>{item.name} — {item.stock} em estoque</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input 
                      type="text" 
                      value={selectedMaterialId} 
                      onChange={(event) => onSelectedMaterialChange(event.target.value)} 
                      placeholder="Nome do material/descrição" 
                    />
                    <input type="text" value={selectedMaterialOrigin} onChange={(event) => onSelectedMaterialOriginChange(event.target.value)} placeholder="Onde comprar? (opcional)" />
                    {onSelectedMaterialPhotoChange ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => onSelectedMaterialPhotoChange(e.target.files?.[0] || null)}
                          style={{ padding: '8px', fontSize: '0.85rem', maxWidth: '220px' }}
                        />
                        {selectedMaterialPhoto && <span style={{fontSize: '0.8rem', color: 'green'}}>✓ Foto anexada</span>}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
              
              <input 
                type="number" 
                min="1" 
                value={selectedQty} 
                onChange={(event) => onSelectedQtyChange(Number(event.target.value) || 1)} 
                style={{ flex: '0 1 80px' }}
                title="Quantidade"
              />
              
              <button type="button" className="secondary-btn" onClick={onAddMaterial} disabled={isAddingMaterial} style={{ flex: '1 1 100px' }}>
                {isAddingMaterial ? 'Adicionando...' : 'Adicionar'}
              </button>
            </div>
            <ul className="selected-materials">
              {selectedMaterials.map((item) => (
                <li key={`${item.materialId || item.name}-${item.qty}`} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ display: 'block', fontWeight: 600 }}>{item.name} × {item.qty}</span>
                    <small style={{ color: 'var(--text-muted)' }}>{item.source === 'cliente' ? 'Cliente compra' : item.source === 'externo' ? 'Externo' : 'Do estoque'}{item.origin ? ` • ${item.origin}` : ''}</small>
                  {item.photoUrl ? (
                    <a href={item.photoUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', margin: '4px 0' }}>
                      <img src={item.photoUrl} alt="Material" style={{ height: 40, borderRadius: 4 }} />
                    </a>
                  ) : null}
                  {item.source !== 'estoque' && onToggleShowOnQuote ? (
                    <label style={{ flexDirection: 'row', alignItems: 'center', fontSize: '0.85rem', marginTop: 4 }}>
                      <input 
                        type="checkbox" 
                        checked={item.showOnQuote} 
                        onChange={() => onToggleShowOnQuote(item.materialId)} 
                        style={{ minHeight: 'auto', padding: 0, margin: 0, width: 'auto' }}
                      />
                      Mostrar no PDF para cliente comprar
                    </label>
                  ) : null}
                </div>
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
        <div className="filters-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input 
            value={search} 
            onChange={(event) => onSearchChange(event.target.value)} 
            placeholder="Buscar cliente ou endereço" 
            style={{ flex: '2 1 200px' }}
          />
          <input 
            type="date" 
            value={filterDate} 
            onChange={(event) => onFilterDateChange(event.target.value)} 
            style={{ flex: '1 1 130px' }}
            title="Filtrar por data"
          />
          <select 
            value={filterStatus} 
            onChange={(event) => onFilterChange(event.target.value as 'Todos' | OrderStatus)}
            style={{ flex: '1 1 150px' }}
          >
            <option value="Todos">Todos os Status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {loading ? <p>Carregando...</p> : orders.length === 0 ? <p className="empty-state">Nenhum atendimento encontrado.</p> : (
          <div className="orders-list">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onEdit={onEditOrder}
                onUpdateStatus={onUpdateStatus}
                onSendWhatsApp={onSendWhatsApp}
                onExportPdf={onExportPdf}
                onConvertToServiceOrder={onConvertToServiceOrder}
                onDelete={onDeleteOrder}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default OrdersPage;
