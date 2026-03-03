import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Lock, Shield, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import './Login.css';

// Detect if we are running inside Replit (REPL_ID is injected as an env var
// by Vite via the import.meta.env mechanism – see vite.config).
// When REPL_ID is present the server will handle real OIDC; otherwise the
// server exposes a /api/mock-login endpoint for development.
const isReplit = Boolean(import.meta.env.VITE_REPL_ID);

export default function Login() {
  const { login, mockLogin } = useAuth();

  // Dev-fallback form state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSSOLogin = () => {
    login();
  };

  const handleMockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await mockLogin(username, password);
    } catch (err: any) {
      const msg = err.message || 'Erro ao fazer login';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <img src="/src/assets/logo.png" alt="Logo" className="w-80 h-auto mb-6" />
        </div>

        {isReplit ? (
          /* ── Replit SSO ── */
          <div className="login-form">
            <p className="text-center text-sm text-text-secondary mb-6">
              Faça login com a sua conta Replit para continuar.
            </p>
            <button
              type="button"
              onClick={handleSSOLogin}
              className="btn-login flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Entrar com Replit
            </button>

            {/* URL error feedback */}
            {new URLSearchParams(window.location.search).get('error') === 'auth_failed' && (
              <div className="error-message mt-4">
                Falha na autenticação. Tente novamente.
              </div>
            )}
          </div>
        ) : (
          /* ── Dev mock login ── */
          <form onSubmit={handleMockSubmit} className="login-form">
            <div className="error-message mb-2 text-xs text-yellow-400 text-center">
              Modo de desenvolvimento — SSO Replit não disponível localmente.
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="username" className="form-label">
                <Mail className="w-4 h-4" />
                Usuário
              </label>
              <input
                id="username"
                type="text"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="form-input"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <Lock className="w-4 h-4" />
                Senha
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-input"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-login"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="login-footer">
          <p>
            <Shield className="w-3 h-3" />
            {isReplit
              ? 'Autenticação segura via Replit SSO (OpenID Connect)'
              : 'Ambiente de desenvolvimento local'}
          </p>
        </div>
      </div>
    </div>
  );
}
