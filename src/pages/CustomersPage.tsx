import type { Customer, Order } from '../types';
import type { getCustomerHistory as GetCustomerHistory } from '../utils/customerHistory';

type Props = {
  customers: Customer[];
  orders: Order[];
  form: { name: string; phone: string; address: string; purchasePreference: string; notes: string; privateNotes: string };
  onFieldChange: (field: 'name' | 'phone' | 'address' | 'purchasePreference' | 'notes' | 'privateNotes', value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onOpenWhatsApp: (customer: Customer) => void;
  getCustomerHistory: typeof GetCustomerHistory;
};

function CustomersPage({ customers, orders, form, onFieldChange, onSubmit, onOpenWhatsApp, getCustomerHistory }: Props) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Clientes</h2>
          <p>Cadastre nome, telefone, endereço, preferências de compra e lembretes de serviços anteriores.</p>
        </div>
      </div>

      <form className="grid-form" onSubmit={onSubmit}>
        <label>
          Nome
          <input value={form.name} onChange={(event) => onFieldChange('name', event.target.value)} required />
        </label>
        <label>
          Telefone
          <input value={form.phone} onChange={(event) => onFieldChange('phone', event.target.value)} required />
        </label>
        <label>
          Endereço
          <input value={form.address} onChange={(event) => onFieldChange('address', event.target.value)} />
        </label>
        <label>
          Preferência de compra
          <input value={form.purchasePreference} onChange={(event) => onFieldChange('purchasePreference', event.target.value)} placeholder="Ex.: compra em loja, material separado" />
        </label>
        <label className="full-width">
          Lembrete / serviço anterior
          <textarea value={form.notes} onChange={(event) => onFieldChange('notes', event.target.value)} rows={3} placeholder="Ex.: troca de disjuntor feita em março, cliente prefere material próprio" />
        </label>
        <label className="full-width">
          Notas privadas de atendimento
          <textarea value={form.privateNotes} onChange={(event) => onFieldChange('privateNotes', event.target.value)} rows={3} placeholder="Informações internas, preferências, observações confidenciais" />
        </label>
        <button className="primary-btn full-width" type="submit">Salvar cliente</button>
      </form>

      <div className="orders-list" style={{ marginTop: '16px' }}>
        {customers.length === 0 ? <p className="empty-state">Nenhum cliente cadastrado ainda.</p> : customers.map((customer) => {
          const history = getCustomerHistory(customer, orders);

          return (
            <article key={customer.id} className="order-card compact">
              <div className="order-top">
                <div>
                  <h3>{customer.name}</h3>
                  <p>{customer.phone}</p>
                </div>
              </div>
              <p>{customer.address || 'Endereço não informado'}</p>
              <p><strong>Preferência:</strong> {customer.purchasePreference || 'Nenhuma'}</p>
              <p><strong>Lembrete:</strong> {customer.notes || 'Sem observações'}</p>
              {customer.privateNotes ? <p><strong>Notas privadas:</strong> {customer.privateNotes}</p> : null}
              <div className="customer-actions">
                <button className="secondary-btn" type="button" onClick={() => onOpenWhatsApp(customer)}>WhatsApp</button>
              </div>
              {history.length > 0 ? (
                <div className="customer-history">
                  <strong>Histórico completo</strong>
                  <ul>
                    {history.map((order) => (
                      <li key={order.id}>{order.serviceType} • {order.date || 'sem data'} • {order.status}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default CustomersPage;
