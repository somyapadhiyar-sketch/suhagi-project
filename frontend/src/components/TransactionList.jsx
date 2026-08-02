import { Edit2, Trash2, List } from 'lucide-react';
import { format } from 'date-fns';

export default function TransactionList({ transactions, onEdit, onDelete }) {
  const formatRupees = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  if (transactions.length === 0) {
    return (
      <div className="card">
        <div className="empty-state">
          <List size={48} />
          <p>No transactions found. Add your monthly income or expenses to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ animationDelay: '0.2s' }}>
      <div className="card-title">Recent Transactions</div>
      <div className="transaction-list">
        {transactions.map((tx) => (
          <div key={tx._id} className="transaction-item">
            <div className="tx-info">
              <div className="tx-desc">{tx.description}</div>
              <div className="tx-meta">
                <span>{format(new Date(tx.date), 'MMM dd, yyyy')}</span>
                <span>•</span>
                <span className="badge">{tx.category}</span>
              </div>
            </div>
            
            <div className="tx-amount">
              <span className={tx.type === 'income' ? 'income' : 'expense'}>
                {tx.type === 'income' ? '+' : '-'}{formatRupees(tx.amount)}
              </span>
              <div className="actions">
                <button className="btn btn-icon" onClick={() => onEdit(tx)} title="Edit">
                  <Edit2 size={16} />
                </button>
                <button className="btn btn-icon danger" onClick={() => onDelete(tx._id)} title="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
