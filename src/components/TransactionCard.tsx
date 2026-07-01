import { Trash2 } from 'lucide-react';
import type { Transaction } from '../types';

type Props = {
  transaction: Transaction;
  onRemove: (id: string) => void;
};

function TransactionCard({ transaction, onRemove }: Props) {
  const isIncome = transaction.type === 'receita';
  
  return (
    <article className="order-card compact" style={{ borderLeft: `4px solid ${isIncome ? '#4caf50' : '#ef5350'}`, paddingLeft: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>{transaction.description}</h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {transaction.date.split('-').reverse().join('/')} • {transaction.category}
          </p>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <strong style={{ color: isIncome ? '#2e7d32' : '#c62828', fontSize: '1.05rem' }}>
            {isIncome ? '+' : '-'} {transaction.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </strong>
          <button 
            type="button" 
            onClick={() => onRemove(transaction.id)} 
            className="icon-btn danger" 
            style={{ width: '28px', height: '28px', background: 'transparent', border: 'none' }}
            title="Excluir"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default TransactionCard;
