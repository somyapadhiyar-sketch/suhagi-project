import { Sparkles, ArrowDownCircle } from 'lucide-react';

export default function WelcomeHeader({ hasIncome, onStartIncome }) {
  return (
    <div className="welcome-banner">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.85rem', borderRadius: '9999px', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid rgba(99, 102, 241, 0.3)', color: '#a5b4fc', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.8rem' }}>
            <Sparkles size={14} /> Smart Financial Intelligence
          </div>
          <h1 className="welcome-title">Welcome to ExpenseTracker</h1>
          <p className="welcome-subtitle">
            Manage your monthly income, track category expenses in Indian Rupees (₹), and optimize your personal budget with real-time analytics.
          </p>
        </div>

        {!hasIncome && (
          <button 
            onClick={onStartIncome}
            className="btn btn-primary"
            style={{ 
              width: 'auto', 
              padding: '0.85rem 1.5rem', 
              background: 'var(--income-gradient)',
              boxShadow: '0 8px 25px rgba(16, 185, 129, 0.35)'
            }}
          >
            <ArrowDownCircle size={20} /> Add Monthly Income First
          </button>
        )}
      </div>
    </div>
  );
}
