import type { MaterialItem, Order } from '../types';

type Props = {
  summary: {
    totalOrders: number;
    pending: number;
    revenue: number;
    stockValue: number;
  };
  upcomingOrders: Order[];
  lowStockMaterials: MaterialItem[];
  onGoToOrders: () => void;
  onGoToInventory: () => void;
  onEditOrder: (order: Order) => void;
};

function DashboardPage({ summary, upcomingOrders, lowStockMaterials, onGoToOrders, onGoToInventory, onEditOrder }: Props) {
  return (
    <div className="page-stack">
      <section className="summary-grid">
        <article className="card highlight-card">
          <div className="card-icon">📋</div>
          <div>
            <h3>Total de atendimentos</h3>
            <strong>{summary.totalOrders}</strong>
          </div>
        </article>
        <article className="card highlight-card">
          <div className="card-icon">⏳</div>
          <div>
            <h3>Pendentes</h3>
            <strong>{summary.pending}</strong>
          </div>
        </article>
        <article className="card highlight-card">
          <div className="card-icon">💰</div>
          <div>
            <h3>Receita concluída</h3>
            <strong>{summary.revenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </article>
        <article className="card highlight-card">
          <div className="card-icon">🧰</div>
          <div>
            <h3>Valor em estoque</h3>
            <strong>{summary.stockValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </article>
      </section>

      <section className="workflow-strip">
        <div className="workflow-step active">1. Novo atendimento</div>
        <div className="workflow-step active">2. Ordem de serviço</div>
        <div className="workflow-step active">3. Finalizado</div>
        <button className="primary-btn hero-cta" type="button" onClick={onGoToOrders}>+ Novo atendimento</button>
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Próximos agendamentos</h2>
              <p>Planejamento rápido para a semana.</p>
            </div>
            <button className="secondary-btn" type="button" onClick={onGoToOrders}>Ver todos</button>
          </div>
          {upcomingOrders.length === 0 ? <p className="empty-state">Nenhum atendimento para os próximos dias.</p> : (
            <div className="orders-list">
              {upcomingOrders.map((order) => (
                <article key={order.id} className="order-card compact" style={{ cursor: 'pointer' }} onClick={() => onEditOrder(order)}>
                  <div className="order-top">
                    <div>
                      <h3>{order.client}</h3>
                      <p>{order.serviceType} • {order.date}</p>
                    </div>
                    <span className={`badge badge-${order.status.toLowerCase().replace(/[^a-z]/g, '')}`}>{order.status}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Materiais em baixa quantidade</h2>
              <p>Itens que precisam de reposição.</p>
            </div>
            <button className="secondary-btn" type="button" onClick={onGoToInventory}>Abrir estoque</button>
          </div>
          {lowStockMaterials.length === 0 ? <p className="empty-state">Tudo em ordem no estoque.</p> : (
            <div className="inventory-list compact">
              {lowStockMaterials.map((item) => (
                <article key={item.id} className="inventory-item">
                  <h4>{item.name}</h4>
                  <p>Estoque atual: {item.stock}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
