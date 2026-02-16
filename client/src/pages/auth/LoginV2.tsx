import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Lock, Shield, Fingerprint, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import './LoginV2.css';

export default function LoginV2() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@tecnopano.com');
  const [password, setPassword] = useState('admin');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorMethod, setTwoFactorMethod] = useState<'sms' | 'app'>('app');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFAMethods, setTwoFAMethods] = useState<{ sms: boolean; app: boolean }>({ sms: false, app: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(
        email,
        password,
        show2FA ? twoFactorCode : undefined,
        show2FA ? twoFactorMethod : undefined
      );
    } catch (error: any) {
      if (error.response?.data?.requires2FA) {
        setTwoFAMethods(error.response.data.methods || { sms: false, app: false });
        setShow2FA(true);
        if (error.response.data.methods?.app) {
          setTwoFactorMethod('app');
        } else if (error.response.data.methods?.sms) {
          setTwoFactorMethod('sms');
        }
        toast.error('Código 2FA necessário');
      } else {
        const errorMsg = error.message || 'Erro ao fazer login';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="loginv2-container">
      {/* ===== LADO ESQUERDO - Painel Decorativo ===== */}
      <div className="loginv2-left">
        {/* Bolinhas vermelhas flutuantes */}
        <div className="loginv2-dots-container">
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
          <div className="loginv2-dot" />
        </div>

        {/* Conteúdo central da marca */}
        <div className="loginv2-left-content">
          <div className="loginv2-brand-icon">
            <Fingerprint size={44} color="#ffffff" strokeWidth={1.5} />
          </div>
          <h1 className="loginv2-brand-title">
            TECNO<span>PANO</span>
          </h1>
          <p className="loginv2-brand-subtitle">Sistema de Gestão</p>
          <div className="loginv2-divider-line" />
          <p className="loginv2-brand-desc">
            Plataforma inteligente para gerenciamento completo de coleta, produção e estoque de panos industriais.
          </p>
        </div>
      </div>

      {/* ===== LADO DIREITO - Formulário ===== */}
      <div className="loginv2-right">
        <div className="loginv2-form-wrapper">
          {/* Cabeçalho */}
          <div className="loginv2-form-header">
            <h2>Bem-vindo de volta</h2>
            <p>Insira suas credenciais para acessar o sistema</p>
          </div>

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="loginv2-form">
            {error && (
              <div className="loginv2-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="loginv2-input-group">
              <label htmlFor="emailv2" className="loginv2-label">
                <Mail />
                Email
              </label>
              <input
                id="emailv2"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="loginv2-input"
                disabled={loading}
              />
            </div>

            <div className="loginv2-input-group">
              <label htmlFor="passwordv2" className="loginv2-label">
                <Lock />
                Senha
              </label>
              <input
                id="passwordv2"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="loginv2-input"
                disabled={loading}
              />
            </div>

            {/* Opções */}
            <div className="loginv2-options">
              <label className="loginv2-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Lembrar-me</span>
              </label>
              <button type="button" className="loginv2-forgot">
                Esqueceu a senha?
              </button>
            </div>

            {/* 2FA Section */}
            {show2FA && (
              <div className="loginv2-2fa">
                {(twoFAMethods.sms || twoFAMethods.app) && (
                  <div>
                    <label className="loginv2-label" style={{ marginBottom: 10 }}>
                      <Shield />
                      Método de Autenticação
                    </label>
                    <div className="loginv2-2fa-methods">
                      {twoFAMethods.app && (
                        <button
                          type="button"
                          onClick={() => setTwoFactorMethod('app')}
                          className={`loginv2-2fa-method ${twoFactorMethod === 'app' ? 'active' : ''}`}
                        >
                          App Autenticador
                        </button>
                      )}
                      {twoFAMethods.sms && (
                        <button
                          type="button"
                          onClick={() => setTwoFactorMethod('sms')}
                          className={`loginv2-2fa-method ${twoFactorMethod === 'sms' ? 'active' : ''}`}
                        >
                          SMS
                        </button>
                      )}
                    </div>
                  </div>
                )}
                <div className="loginv2-input-group">
                  <label className="loginv2-label">
                    <Shield />
                    {twoFactorMethod === 'sms' ? 'Código SMS' : 'Código do App'}
                  </label>
                  <input
                    type="text"
                    placeholder="000000"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    className="loginv2-input"
                    maxLength={6}
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="loginv2-btn"
            >
              {loading ? (
                <>
                  <span className="loginv2-spinner" />
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="loginv2-footer">
            <p>
              <Shield />
              Protegido com criptografia de ponta a ponta
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
