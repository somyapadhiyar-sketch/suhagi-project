import { LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  if (!user) return null;

  return (
    <nav className="navbar-custom">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          background: 'var(--primary-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          color: '#fff',
          flexShrink: 0
        }}>
          {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
        </div>
        <span style={{ 
          fontSize: '0.95rem', 
          fontWeight: 600, 
          color: 'var(--text-main)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '200px'
        }}>
          {user.email}
        </span>
      </div>

      <button className="btn btn-icon danger" onClick={onLogout} title="Log Out" style={{ display: 'flex', gap: '0.5rem', padding: '0.5rem 0.85rem' }}>
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </nav>
  );
}
