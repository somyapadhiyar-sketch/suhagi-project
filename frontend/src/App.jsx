import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search } from 'lucide-react';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import ExpenseChart from './components/ExpenseChart';
import SummaryCards from './components/SummaryCards';
import WelcomeHeader from './components/WelcomeHeader';
import AuthModal from './components/AuthModal';
import Navbar from './components/Navbar';

const API_URL = 'https://suhagi-project.onrender.com/api/transactions';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [formType, setFormType] = useState('expense');

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchTransactions = async () => {
    if (!token) return;
    try {
      const query = searchQuery ? `?search=${searchQuery}` : '';
      const response = await axios.get(`${API_URL}${query}`, getAuthHeader());
      setTransactions(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
      }
      console.error('Error fetching transactions:', error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTransactions();
    }
  }, [searchQuery, token]);

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setTransactions([]);
  };

  const handleSaveTransaction = async (transactionData) => {
    try {
      if (editingTransaction) {
        await axios.put(`${API_URL}/${editingTransaction._id}`, transactionData, getAuthHeader());
      } else {
        await axios.post(API_URL, transactionData, getAuthHeader());
      }
      setEditingTransaction(null);
      fetchTransactions();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, getAuthHeader());
      fetchTransactions();
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
  };

  const hasIncome = transactions.some(t => t.type === 'income');

  return (
    <div>
      {!token ? (
        <AuthModal onLoginSuccess={handleLoginSuccess} />
      ) : (
        <>
          <Navbar user={user} onLogout={handleLogout} />
          <div className="container">
            <WelcomeHeader 
              hasIncome={hasIncome} 
              onStartIncome={() => setFormType('income')} 
            />

            <SummaryCards transactions={transactions} />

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
                  defaultType={formType}
                />
                <ExpenseChart transactions={transactions} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
