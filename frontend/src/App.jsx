import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search } from 'lucide-react';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import ExpenseChart from './components/ExpenseChart';

const API_URL = 'https://suhagi-project.onrender.com/api/transactions';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTransaction, setEditingTransaction] = useState(null);

  const fetchTransactions = async () => {
    try {
      const query = searchQuery ? `?search=${searchQuery}` : '';
      const response = await axios.get(`${API_URL}${query}`);
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [searchQuery]);

  const handleSaveTransaction = async (transactionData) => {
    try {
      if (editingTransaction) {
        await axios.put(`${API_URL}/${editingTransaction._id}`, transactionData);
      } else {
        await axios.post(API_URL, transactionData);
      }
      setEditingTransaction(null);
      fetchTransactions();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTransactions();
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
  };

  return (
    <div className="container">
      <header className="header">
        <h1>ExpenseTracker</h1>
        <p>Master your money, beautifully.</p>
      </header>

      <div className="flex-between">
        <div className="search-bar" style={{ maxWidth: '400px' }}>
          <Search className="search-icon" size={20} />
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search transactions..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <TransactionList 
            transactions={transactions} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
          />
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <TransactionForm 
            onSave={handleSaveTransaction} 
            editingTransaction={editingTransaction} 
            onCancel={() => setEditingTransaction(null)} 
          />
          <ExpenseChart transactions={transactions} />
        </div>
      </div>
    </div>
  );
}

export default App;
