import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { apiClient } from '../api/client';
import { marketingAuth } from '../authService';
import { resolveSafePortalRedirect } from '../utils/portalRedirect';
import '../css/Login.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiClient('/marketing-panel/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      if (res?.success && res?.token && res?.user) {
        marketingAuth.saveSession(res.token, res.user);
        navigate(resolveSafePortalRedirect(location.state, '/', '/'), { replace: true });
      } else {
        setError('Invalid username or password.');
      }
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="admin-login-orbit admin-login-orbit-one" aria-hidden="true" />
      <div className="admin-login-orbit admin-login-orbit-two" aria-hidden="true" />
      <div className="admin-login-brand">
        <img className="admin-brand-logo" src="/logo-icon.png" alt="QIN" />
        <span className="admin-brand-name">
          Rooms<span>MARKETING PANEL</span>
        </span>
      </div>
      <div className="admin-login-layout">
        <section className="admin-login-intro">
          <span className="admin-login-kicker">
            <span />
            THE QIN MARKETING WORKSPACE
          </span>
          <h1>
            Marketing team.
            <br />
            All in one place.
          </h1>
          <p>
            Manage your marketing managers and field agents, assign reporting structures, and control OTP access.
          </p>
          <div className="admin-login-feature">
            <ShieldCheck size={20} />
            <div>
              Isolated marketing roster
              <span>Managers and Field Agents — managed cleanly.</span>
            </div>
          </div>
        </section>
        <section className="login-box" aria-labelledby="marketing-login-title">
          <div className="admin-login-lock">
            <LockKeyhole size={25} strokeWidth={1.5} />
          </div>
          <p className="admin-login-eyebrow">WELCOME TO YOUR WORKSPACE</p>
          <h2 id="marketing-login-title" className="login-title">
            Marketing Panel
          </h2>
          <p className="login-subtitle">Sign in to manage your marketing team.</p>
          {error && (
            <div id="marketing-login-error" className="login-error" role="alert">
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} className="login-form">
            <div>
              <label htmlFor="marketing-username" className="login-label">
                Username
              </label>
              <input
                id="marketing-username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="login-input"
                placeholder="admin"
                autoComplete="username"
                aria-describedby={error ? 'marketing-login-error' : undefined}
              />
            </div>
            <div>
              <label htmlFor="marketing-password" className="login-label">
                Password
              </label>
              <div className="admin-password-field">
                <input
                  id="marketing-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="login-input"
                  placeholder="Enter password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="login-btn">
              {loading ? 'Signing in…' : 'Enter workspace'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
          <div className="admin-login-restricted">
            <ShieldCheck size={14} />
            Authorized marketing administrators only
          </div>
        </section>
      </div>
      <footer className="admin-login-footer">
        <span>Qin · Marketing Operations</span>
        <span>marketing.qinrooms.com</span>
      </footer>
    </div>
  );
}
