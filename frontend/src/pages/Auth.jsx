import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Key, Mail, User as UserIcon, ShieldAlert } from 'lucide-react';

const Auth = () => {
  const { login, register, error, setError } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  // Clear errors when toggling modes
  useEffect(() => {
    setError(null);
    setFormError('');
  }, [isLoginMode, setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Please enter all required fields.');
      return;
    }

    if (!isLoginMode && !username) {
      setFormError('Please choose a username.');
      return;
    }

    if (!isLoginMode && password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    if (isLoginMode) {
      await login(email, password);
    } else {
      await register(username, email, password);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">TaskFlow</div>
          <p className="auth-subtitle">
            {isLoginMode 
              ? 'Organize, track, and streamline your workflow' 
              : 'Create an account to build your taskboard'}
          </p>
        </div>

        {(formError || error) && (
          <div className="alert alert-danger">
            <ShieldAlert size={18} />
            <span>{formError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          {!isLoginMode && (
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                  <UserIcon size={18} />
                </span>
                <input
                  type="text"
                  id="username"
                  className="form-input"
                  placeholder="john_doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                  autoComplete="off"
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                <Mail size={18} />
              </span>
              <input
                type="email"
                id="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '48px' }}
                autoComplete="off"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                <Key size={18} />
              </span>
              <input
                type="password"
                id="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '48px' }}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            {isLoginMode ? (
              <>
                <LogIn size={18} />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {isLoginMode ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button" 
            onClick={() => setIsLoginMode(!isLoginMode)}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--accent-light)', 
              fontWeight: '600', 
              cursor: 'pointer',
              fontFamily: 'inherit',
              textDecoration: 'underline'
            }}
          >
            {isLoginMode ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
