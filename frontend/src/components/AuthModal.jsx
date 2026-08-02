import { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';

const AUTH_URL = 'https://suhagi-project.onrender.com/api/auth';

export default function AuthModal({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'otp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [demoOtp, setDemoOtp] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const res = await axios.post(`${AUTH_URL}/signup`, { email, password });
        setInfoMsg(res.data.message);
        if (res.data.otpForTesting) {
          setDemoOtp(res.data.otpForTesting);
        }
        setMode('otp');
      } else if (mode === 'otp') {
        const res = await axios.post(`${AUTH_URL}/verify-otp`, { email, otp });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        onLoginSuccess(res.data.token, res.data.user);
      } else if (mode === 'login') {
        const res = await axios.post(`${AUTH_URL}/login`, { email, password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        onLoginSuccess(res.data.token, res.data.user);
      }
    } catch (err) {
      if (err.response?.data?.needsVerification) {
        setInfoMsg('Please enter the 6-digit verification OTP sent to your email.');
        setMode('otp');
      } else {
        setError(err.response?.data?.message || 'An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${AUTH_URL}/resend-otp`, { email });
      setInfoMsg(res.data.message);
      if (res.data.otpForTesting) setDemoOtp(res.data.otpForTesting);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(9, 13, 22, 0.85)',
      backdropFilter: 'blur(16px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1.5rem'
    }}>
      <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '1rem',
            background: 'var(--primary-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            boxShadow: 'var(--shadow-glow)'
          }}>
            {mode === 'otp' ? <ShieldCheck size={32} color="#fff" /> : <KeyRound size={32} color="#fff" />}
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Email Verification'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {mode === 'login' ? 'Log in to access your private expense dashboard' : mode === 'signup' ? 'Sign up to manage your personal finances' : `Enter the 6-digit OTP code sent to ${email}`}
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            color: '#f43f5e',
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            marginBottom: '1.25rem',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        {infoMsg && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#10b981',
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            marginBottom: '1.25rem',
            fontSize: '0.875rem'
          }}>
            {infoMsg}
          </div>
        )}

        {demoOtp && mode === 'otp' && (
          <div style={{
            background: 'rgba(99, 102, 241, 0.15)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            color: '#a5b4fc',
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            marginBottom: '1.25rem',
            fontSize: '0.875rem',
            textAlign: 'center'
          }}>
            <strong>Verification OTP:</strong> {demoOtp}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode !== 'otp' && (
            <>
              <div className="form-group">
                <label>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                  <input
                    type="email"
                    className="form-control"
                    style={{ paddingLeft: '2.75rem' }}
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                  <input
                    type="password"
                    className="form-control"
                    style={{ paddingLeft: '2.75rem' }}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'otp' && (
            <div className="form-group">
              <label>6-Digit Verification Code</label>
              <input
                type="text"
                className="form-control"
                style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem', fontWeight: 'bold' }}
                placeholder="123456"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Send OTP Code' : 'Verify & Continue'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        {mode === 'otp' && (
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              style={{ background: 'none', border: 'none', color: '#a5b4fc', cursor: 'pointer', fontSize: '0.875rem' }}
            >
              Resend OTP Code
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--card-border)' }}>
          {mode === 'login' ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Don't have an account?{' '}
              <span
                onClick={() => { setMode('signup'); setError(''); setInfoMsg(''); }}
                style={{ color: '#8b5cf6', cursor: 'pointer', fontWeight: 600 }}
              >
                Sign Up
              </span>
            </p>
          ) : (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <span
                onClick={() => { setMode('login'); setError(''); setInfoMsg(''); }}
                style={{ color: '#8b5cf6', cursor: 'pointer', fontWeight: 600 }}
              >
                Log In
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
