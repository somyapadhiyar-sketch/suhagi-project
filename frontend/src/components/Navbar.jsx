import { LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  if (!user) return null;

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem 2rem',
      background: 'var(--card-bg)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--card-border)',
      marginBottom: '2rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: 'var(--primary-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          color: '#fff'
        }}>
          {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
        </div>
        <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>
          {user.email}
        </span>
      </div>

      <button className="btn btn-icon danger" onClick={onLogout} title="Log Out" style={{ display: 'flex', gap: '0.5rem', padding: '0.5rem 1rem' }}>
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </nav>
  );
}
