import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';

const Auth = () => {
  const { login, register, logout } = useAuth();
  
  // Switch between 'login' and 'register' mode
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  // Form values
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // Default role for registration

  // State feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    if (isLoginMode) {
      const result = await login(email, password);
      if (!result.success) {
        setErrorMsg(result.message);
        setIsSubmitting(false);
      } else {
        // Verify role selection matches the logged in user role
        if (result.user.role !== role) {
          setErrorMsg(`Access denied: This account is not registered as a ${role === 'admin' ? 'Admin' : 'User'}.`);
          logout();
          setIsSubmitting(false);
        }
      }
    } else {
      if (!username || !email || !password) {
        setErrorMsg('All fields are required.');
        setIsSubmitting(false);
        return;
      }
      const result = await register(username, email, password, role);
      if (result.success) {
        setSuccessMsg('Account registered successfully! Redirecting...');
      } else {
        setErrorMsg(result.message);
        setIsSubmitting(false);
      }
    }
  };



  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
    }}>
      <div className="glass-panel animate-slide" style={{
        maxWidth: '460px',
        width: '100%',
        padding: '40px',
        border: '1px solid var(--border-gold)',
      }}>
        {/* Luxury Branding */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--gold-primary)', marginBottom: '8px' }}>
            <span style={{ fontSize: '1rem', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 600 }}>
              Fine Dining
            </span>
          </div>
          <h1 className="gold-title" style={{ fontSize: '2.4rem', fontWeight: 500, margin: '5px 0' }}>
            Gourmet Reserve
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            {isLoginMode ? 'Reserve your exclusive dining table' : 'Join our gourmet tasting list'}
          </p>
        </div>

        {/* Error / Success Toast alerts inside form */}
        {errorMsg && (
          <div className="alert-box alert-error">
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert-box alert-success">
            <CheckCircle2 size={20} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Actual Form */}
        <form onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. John Doe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. guest@restaurant.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Account Role</label>
            <select
              className="form-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="customer">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginTop: '10px' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              'Authenticating...'
            ) : isLoginMode ? (
              <>
                <LogIn size={18} />
                <span>Login</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Create Profile</span>
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div style={{ textAlign: 'center', marginTop: '25px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {isLoginMode ? (
            <p>
              New guest?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLoginMode(false);
                  setErrorMsg('');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Register here
              </button>
            </p>
          ) : (
            <p>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLoginMode(true);
                  setErrorMsg('');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Log in here
              </button>
            </p>
          )}
        </div>


      </div>
    </div>
  );
};

export default Auth;
