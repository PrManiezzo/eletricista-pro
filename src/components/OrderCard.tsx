import { Edit2, MessageCircle, FileText, CheckCircle, Wrench, Trash2 } from 'lucide-react';
import type { Order, OrderStatus } from '../types';

type Props = {
  order: Order;
  onEdit: (order: Order) => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  onSendWhatsApp?: (order: Order) => void;
  onExportPdf?: (order: Order) => void;
  onConvertToServiceOrder?: (order: Order) => void;
  onDelete: (order: Order) => void;
};

const statusOptions: OrderStatus[] = [
  'Visita Técnica', 'Orçamento', 'Ordem de Serviço', 'Finalizado', 'Concluído', 'Cancelado'
];

function OrderCard({
  order,
  onEdit,
  onUpdateStatus,
  onSendWhatsApp,
  onExportPdf,
  onConvertToServiceOrder,
  onDelete
}: Props) {
  const isServiceOrder = order.status === 'Ordem de Serviço' || order.status === 'Finalizado' || order.status === 'Concluído';

  return (
    <article className="order-card compact">
      <div className="order-top">
        <div>
          <h3 style={{ fontSize: '1.05rem', margin: '0 0 2px 0' }}>{order.client}</h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{order.serviceType} • {order.date || 'Sem data'}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="order-total" style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--primary-dark)' }}>{order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          <span className={`badge badge-${order.status.toLowerCase().replace(/[^a-z]/g, '')}`}>{order.status}</span>
        </div>
      </div>
      
      <div className="order-actions" style={{ display: 'flex', gap: '8px', marginTop: '12px', alignItems: 'center' }}>
        <select 
          value={order.status} 
          onChange={(event) => onUpdateStatus(order.id, event.target.value as OrderStatus)}
          style={{ flex: 1, minWidth: '0', padding: '6px 8px', fontSize: '0.85rem', height: '36px', margin: 0 }}
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        
        <button type="button" className="icon-btn" onClick={() => onEdit(order)} title="Editar">
          <Edit2 size={16} />
        </button>
        
        {onSendWhatsApp ? (
          <button type="button" className="icon-btn success" onClick={() => onSendWhatsApp(order)} title="WhatsApp">
            <MessageCircle size={16} />
          </button>
        ) : null}
        
        {onExportPdf ? (
          <button type="button" className="icon-btn" onClick={() => onExportPdf(order)} title="Exportar PDF">
            <FileText size={16} />
          </button>
        ) : null}
        
        {onConvertToServiceOrder ? (
          <button type="button" className="icon-btn primary" onClick={() => onConvertToServiceOrder(order)} title={isServiceOrder ? 'Finalizar serviço' : 'Ordem de serviço'}>
            {isServiceOrder ? <CheckCircle size={16} /> : <Wrench size={16} />}
          </button>
        ) : null}
        
        <button type="button" className="icon-btn danger" onClick={() => onDelete(order)} title="Excluir">
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

export default OrderCard;
