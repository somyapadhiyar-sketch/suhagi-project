import { useState, useEffect } from 'react';
import { PlusCircle, Save, X, TrendingUp, TrendingDown } from 'lucide-react';

const CATEGORIES = ['Food', 'Rent', 'Utilities', 'Entertainment', 'Transport', 'Salary', 'Investment', 'Other'];

export default function TransactionForm({ onSave, editingTransaction, onCancel, defaultType = 'expense' }) {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: CATEGORIES[0],
    type: defaultType,
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        ...editingTransaction,
        date: new Date(editingTransaction.date).toISOString().split('T')[0]
      });
    } else {
      setFormData({
        description: '',
        amount: '',
        category: CATEGORIES[0],
        type: defaultType,
        date: new Date().toISOString().split('T')[0]
      });
    }
  }, [editingTransaction, defaultType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (newType) => {
    setFormData(prev => ({ ...prev, type: newType }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...formData, amount: Number(formData.amount) });
    if (!editingTransaction) {
      setFormData({
        description: '',
        amount: '',
        category: CATEGORIES[0],
        type: 'expense',
        date: new Date().toISOString().split('T')[0]
      });
    }
  };

  return (
    <div className="card" style={{ animationDelay: '0.1s' }}>
      <div className="card-title">
        {editingTransaction ? <><Save size={20}/> Edit Entry</> : <><PlusCircle size={20}/> New Entry</>}
      </div>

      {/* Segmented Pill Switch (Replaces Dropdown) */}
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

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Description</label>
          <input 
            type="text" 
            name="description" 
            className="form-control" 
            placeholder={formData.type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Groceries'} 
            value={formData.description} 
            onChange={handleChange}
            required 
          />
        </div>

        <div className="form-group">
          <label>Amount (₹ INR)</label>
          <input 
            type="number" 
            name="amount" 
            className="form-control" 
            placeholder="₹ 0.00"
            step="0.01" 
            value={formData.amount} 
            onChange={handleChange}
            required 
          />
        </div>

        <div className="form-group">
          <label>Date</label>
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
          <label>Category</label>
          <select name="category" className="form-control" value={formData.category} onChange={handleChange}>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            style={{
              background: formData.type === 'income' ? 'var(--income-gradient)' : 'var(--primary-gradient)'
            }}
          >
            {editingTransaction ? 'Update Entry' : formData.type === 'income' ? 'Add Income (₹)' : 'Add Expense (₹)'}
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
