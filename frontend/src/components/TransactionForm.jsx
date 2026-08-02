import { useState, useEffect } from 'react';
import { PlusCircle, Save, X, TrendingUp, TrendingDown, DollarSign, Calendar, Tag, FileText } from 'lucide-react';

const EXPENSE_CATEGORIES = ['Food & Dining', 'House Rent', 'Utilities & Bills', 'Entertainment', 'Transport & Fuel', 'Shopping', 'Healthcare', 'Other'];
const INCOME_SOURCES = ['Monthly Salary', 'Extra Income', 'Freelance & Side Project', 'Investments', 'Bonus & Gift'];

export default function TransactionForm({ onSave, editingTransaction, onCancel, defaultType = 'expense' }) {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: EXPENSE_CATEGORIES[0],
    type: defaultType,
    date: new Date().toISOString().split('T')[0],
    incomeSource: INCOME_SOURCES[0]
  });

  const [formError, setFormError] = useState('');

  useEffect(() => {
    setFormError('');
    if (editingTransaction) {
      setFormData({
        ...editingTransaction,
        date: new Date(editingTransaction.date).toISOString().split('T')[0],
        incomeSource: editingTransaction.category || INCOME_SOURCES[0]
      });
    } else {
      setFormData({
        description: '',
        amount: '',
        category: formData.type === 'income' ? INCOME_SOURCES[0] : EXPENSE_CATEGORIES[0],
        type: defaultType,
        date: new Date().toISOString().split('T')[0],
        incomeSource: INCOME_SOURCES[0]
      });
    }
  }, [editingTransaction, defaultType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (newType) => {
    setFormData(prev => ({
      ...prev,
      type: newType,
      category: newType === 'income' ? formData.incomeSource : EXPENSE_CATEGORIES[0],
      description: newType === 'income' && formData.incomeSource === 'Monthly Salary' ? 'Monthly Salary' : prev.description
    }));
  };

  const handleIncomeSourceChange = (source) => {
    setFormData(prev => ({
      ...prev,
      incomeSource: source,
      category: source,
      description: source === 'Monthly Salary' ? 'Monthly Salary' : prev.description === 'Monthly Salary' ? '' : prev.description
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const numAmount = Number(formData.amount);
    if (!numAmount || numAmount <= 0) {
      setFormError('Amount must be a positive number greater than ₹0.');
      return;
    }
    
    const finalDescription = formData.type === 'income' 
      ? (formData.incomeSource === 'Monthly Salary' ? 'Monthly Salary' : (formData.description || formData.incomeSource))
      : formData.description;

    const finalCategory = formData.type === 'income' ? formData.incomeSource : formData.category;

    onSave({
      description: finalDescription,
      amount: Math.abs(numAmount),
      category: finalCategory,
      type: formData.type,
      date: formData.date
    });

    if (!editingTransaction) {
      setFormData({
        description: '',
        amount: '',
        category: EXPENSE_CATEGORIES[0],
        type: formData.type,
        date: new Date().toISOString().split('T')[0],
        incomeSource: INCOME_SOURCES[0]
      });
    }
  };

  return (
    <div className="card" style={{ animationDelay: '0.1s', border: formData.type === 'income' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)' }}>
      <div className="card-title" style={{ color: formData.type === 'income' ? '#10b981' : '#f43f5e' }}>
        {editingTransaction ? (
          <><Save size={22}/> Edit {formData.type === 'income' ? 'Income' : 'Expense'}</>
        ) : (
          <><PlusCircle size={22}/> Add New {formData.type === 'income' ? 'Income' : 'Expense'}</>
        )}
      </div>

      {/* Animated Segmented Switch */}
      <div className="type-toggle-container">
        <button
          type="button"
          className={`type-toggle-btn ${formData.type === 'expense' ? 'active expense' : ''}`}
          onClick={() => handleTypeChange('expense')}
        >
          <TrendingDown size={18} /> Expense
        </button>
        <button
          type="button"
          className={`type-toggle-btn ${formData.type === 'income' ? 'active income' : ''}`}
          onClick={() => handleTypeChange('income')}
        >
          <TrendingUp size={18} /> Income
        </button>
      </div>

      {formError && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.15)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          color: '#f43f5e',
          padding: '0.75rem 1rem',
          borderRadius: '0.75rem',
          marginBottom: '1.25rem',
          fontSize: '0.875rem'
        }}>
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} key={formData.type} style={{ animation: 'fadeInUp 0.4s ease-out' }}>
        
        {/* INCOME FORM MODE */}
        {formData.type === 'income' ? (
          <>
            <div className="form-group">
              <label><Tag size={14} style={{ marginRight: '4px' }} /> Select Income Source</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                {INCOME_SOURCES.map(source => (
                  <button
                    key={source}
                    type="button"
                    onClick={() => handleIncomeSourceChange(source)}
                    style={{
                      padding: '0.65rem 0.75rem',
                      borderRadius: '0.6rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: formData.incomeSource === source ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.08)',
                      background: formData.incomeSource === source ? 'rgba(16, 185, 129, 0.2)' : 'rgba(9, 13, 22, 0.6)',
                      color: formData.incomeSource === source ? '#10b981' : 'var(--text-muted)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'center'
                    }}
                  >
                    {source}
                  </button>
                ))}
              </div>
            </div>

            {formData.incomeSource !== 'Monthly Salary' && (
              <div className="form-group" style={{ animation: 'fadeInDown 0.3s ease-out' }}>
                <label><FileText size={14} style={{ marginRight: '4px' }} /> Income Note / Detail (e.g. Freelance Client, Extra Bonus)</label>
                <input 
                  type="text" 
                  name="description" 
                  className="form-control" 
                  placeholder="e.g. Website Design Project" 
                  value={formData.description} 
                  onChange={handleChange}
                  required 
                />
              </div>
            )}

            <div className="form-group">
              <label><DollarSign size={14} style={{ marginRight: '4px' }} /> Monthly Income Amount (₹ INR)</label>
              <input 
                type="number" 
                name="amount" 
                className="form-control" 
                placeholder="₹ 50000"
                step="0.01" 
                min="0.01"
                onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }}
                value={formData.amount} 
                onChange={handleChange}
                required 
              />
            </div>

            <div className="form-group">
              <label><Calendar size={14} style={{ marginRight: '4px' }} /> Income Date</label>
              <input 
                type="date" 
                name="date" 
                className="form-control" 
                value={formData.date} 
                onChange={handleChange}
                required 
              />
            </div>
          </>
        ) : (
          /* EXPENSE FORM MODE */
          <>
            <div className="form-group">
              <label><FileText size={14} style={{ marginRight: '4px' }} /> Expense Description</label>
              <input 
                type="text" 
                name="description" 
                className="form-control" 
                placeholder="e.g. Grocery Shopping" 
                value={formData.description} 
                onChange={handleChange}
                required 
              />
            </div>

            <div className="form-group">
              <label><DollarSign size={14} style={{ marginRight: '4px' }} /> Expense Amount (₹ INR)</label>
              <input 
                type="number" 
                name="amount" 
                className="form-control" 
                placeholder="₹ 1500"
                step="0.01" 
                min="0.01"
                onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }}
                value={formData.amount} 
                onChange={handleChange}
                required 
              />
            </div>

            <div className="form-group">
              <label><Calendar size={14} style={{ marginRight: '4px' }} /> Expense Date</label>
              <input 
                type="date" 
                name="date" 
                className="form-control" 
                value={formData.date} 
                onChange={handleChange}
                required 
              />
            </div>

            <div className="form-group">
              <label><Tag size={14} style={{ marginRight: '4px' }} /> Category</label>
              <select name="category" className="form-control" value={formData.category} onChange={handleChange}>
                {EXPENSE_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            style={{
              background: formData.type === 'income' ? 'var(--income-gradient)' : 'var(--expense-gradient)',
              boxShadow: formData.type === 'income' ? '0 8px 25px rgba(16, 185, 129, 0.35)' : '0 8px 25px rgba(244, 63, 94, 0.35)'
            }}
          >
            {editingTransaction ? 'Update Entry' : formData.type === 'income' ? 'Save Income (₹)' : 'Save Expense (₹)'}
          </button>
          {editingTransaction && (
            <button type="button" className="btn btn-icon" onClick={onCancel} style={{ border: '1px solid var(--border-color)' }}>
              <X size={20} />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
