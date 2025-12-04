import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';

import { useAuth } from '../context/useAuth';

export default function LoginPage() {
  const { login, user, initializing } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!initializing && user) {
    return <Navigate to="/rounds" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти. Повторите попытку.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page page--centered">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Войти</h1>
        <label className="form-field">
          Имя пользователя
          <input
            type="text"
            name="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Введите имя"
            minLength={3}
            maxLength={32}
            required
            autoComplete="username"
          />
        </label>
        <label className="form-field">
          Пароль
          <input
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            minLength={3}
            maxLength={64}
            required
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? 'Входим...' : 'Войти'}
        </button>
        <div className="login-card__hint">Если вас нет в базе — мы создадим профиль автоматически.</div>
        {error && <div className="form-error">{error}</div>}
      </form>
    </div>
  );
}

