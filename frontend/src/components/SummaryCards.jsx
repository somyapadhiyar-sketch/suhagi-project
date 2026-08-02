import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

export default function SummaryCards({ transactions }) {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const formatRupees = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="summary-grid">
      <div className="stat-card" style={{ animationDelay: '0.1s' }}>
        <div className="stat-icon income">
          <TrendingUp size={28} />
        </div>
        <div>
          <div className="stat-label">Total Monthly Income</div>
          <div className="stat-value" style={{ color: '#10b981' }}>
            {formatRupees(totalIncome)}
          </div>
        </div>
      </div>

      <div className="stat-card" style={{ animationDelay: '0.2s' }}>
        <div className="stat-icon expense">
          <TrendingDown size={28} />
        </div>
        <div>
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value" style={{ color: '#f43f5e' }}>
            {formatRupees(totalExpense)}
          </div>
        </div>
      </div>

      <div className="stat-card" style={{ animationDelay: '0.3s' }}>
        <div className="stat-icon balance">
          <Wallet size={28} />
        </div>
        <div>
          <div className="stat-label">Net Remaining Balance</div>
          <div className="stat-value" style={{ color: netBalance >= 0 ? '#60a5fa' : '#f43f5e' }}>
            {formatRupees(netBalance)}
          </div>
        </div>
      </div>
    </div>
  );
}
