import { type FormEvent, useState } from 'react';
import type { Transaction } from '../types';
import TransactionCard from '../components/TransactionCard';

type Props = {
  transactions: Transaction[];
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  onRemoveTransaction: (id: string) => void;
};

const CATEGORIES = [
  'Materiais',
  'Serviços',
  'Combustível',
  'Alimentação',
  'Ferramentas',
  'Outros'
];

function FinancePage({ transactions, onAddTransaction, onRemoveTransaction }: Props) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'receita' | 'despesa'>('receita');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);

  const totalIncome = transactions.filter(t => t.type === 'receita').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'despesa').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    
    onAddTransaction({
      description,
      amount: Number(amount),
      type,
      date,
      category
    });

    setDescription('');
    setAmount('');
  };

  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="page-stack">
      <section className="summary-grid">
        <article className="card highlight-card" style={{ background: balance >= 0 ? 'var(--primary-light)' : '#ffebee', color: balance >= 0 ? 'var(--primary-dark)' : '#c62828' }}>
          <div className="card-icon" style={{ opacity: 0.8 }}>💰</div>
          <div>
            <h3 style={{ color: 'inherit' }}>Saldo Atual</h3>
            <strong>{balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </article>
        <article className="card highlight-card">
          <div className="card-icon">⬆️</div>
          <div>
            <h3>Receitas</h3>
            <strong style={{ color: '#2e7d32' }}>{totalIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </article>
        <article className="card highlight-card">
          <div className="card-icon">⬇️</div>
          <div>
            <h3>Despesas</h3>
            <strong style={{ color: '#c62828' }}>{totalExpense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Novo Lançamento</h2>
            <p>Adicione receitas ou despesas ao seu fluxo de caixa.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="standard-form">
          <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
            <label className="radio-label" style={{ padding: '10px', background: type === 'receita' ? '#e8f5e9' : 'var(--bg-card)', borderRadius: 12, border: type === 'receita' ? '2px solid #4caf50' : '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <input type="radio" name="type" value="receita" checked={type === 'receita'} onChange={() => setType('receita')} style={{ display: 'none' }} />
              <strong style={{ color: '#2e7d32' }}>Receita</strong>
            </label>
            <label className="radio-label" style={{ padding: '10px', background: type === 'despesa' ? '#ffebee' : 'var(--bg-card)', borderRadius: 12, border: type === 'despesa' ? '2px solid #ef5350' : '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <input type="radio" name="type" value="despesa" checked={type === 'despesa'} onChange={() => setType('despesa')} style={{ display: 'none' }} />
              <strong style={{ color: '#c62828' }}>Despesa</strong>
            </label>
          </div>

          <div className="form-group">
            <label>Descrição</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Pagamento Cliente X" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Valor (R$)</label>
              <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Data</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label>Categoria</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="primary-btn full-width">Adicionar Lançamento</button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Histórico de Transações</h2>
        </div>
        {sortedTransactions.length === 0 ? (
          <p className="empty-state">Nenhuma transação registrada.</p>
        ) : (
          <div className="orders-list">
            {sortedTransactions.map(t => (
              <TransactionCard 
                key={t.id} 
                transaction={t} 
                onRemove={onRemoveTransaction} 
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default FinancePage;
