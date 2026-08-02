import { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, KeyRound, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

const AUTH_URL = 'https://suhagi-project.onrender.com/api/auth';

export default function AuthModal({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'otp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');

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
          setGeneratedOtp(res.data.otpForTesting);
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
        setInfoMsg('Please enter your 6-digit verification code below.');
        setMode('otp');
      } else {
        setError(err.response?.data?.message || 'An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFillAndVerify = async (codeToUse) => {
    const targetOtp = codeToUse || generatedOtp;
    if (!targetOtp) return;
    setOtp(targetOtp);
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${AUTH_URL}/verify-otp`, { email, otp: targetOtp });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onLoginSuccess(res.data.token, res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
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
      if (res.data.otpForTesting) setGeneratedOtp(res.data.otpForTesting);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate new OTP code.');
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
      background: 'rgba(9, 13, 22, 0.88)',
      backdropFilter: 'blur(20px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1.5rem'
    }}>
      <div className="card" style={{ maxWidth: '450px', width: '100%', padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1.25rem',
            background: 'var(--primary-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem',
            boxShadow: 'var(--shadow-glow)'
          }}>
            {mode === 'otp' ? <ShieldCheck size={34} color="#fff" /> : <KeyRound size={34} color="#fff" />}
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Account Verification'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.35rem' }}>
            {mode === 'login' ? 'Log in to access your private expense dashboard' : mode === 'signup' ? 'Sign up to manage your personal finances' : `Verify your email: ${email}`}
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            color: '#f43f5e',
            padding: '0.85rem 1rem',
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
            padding: '0.85rem 1rem',
            borderRadius: '0.75rem',
            marginBottom: '1.25rem',
            fontSize: '0.875rem'
          }}>
            {infoMsg}
          </div>
        )}

        {/* Instant OTP Banner */}
        {mode === 'otp' && generatedOtp && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(16, 185, 129, 0.2) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '1rem',
            padding: '1.25rem',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.8rem', color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700, marginBottom: '0.5rem' }}>
              Your 6-Digit Security Code
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '0.4rem', color: '#10b981', fontFamily: 'monospace' }}>
              {generatedOtp}
            </div>
            <button
              type="button"
              onClick={() => handleAutoFillAndVerify(generatedOtp)}
              disabled={loading}
              className="btn btn-primary"
              style={{
                marginTop: '1rem',
                padding: '0.6rem 1.25rem',
                fontSize: '0.875rem',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
              }}
            >
              <Zap size={16} /> Auto-Verify Code
            </button>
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
              <label>Enter 6-Digit Code Manually</label>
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
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Generate Security OTP' : 'Verify & Enter Dashboard'}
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
              Generate New OTP Code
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
