
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Register() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setSuccess('');

    // Walidacja username
    if (username.trim().length < 3 || username.trim().length > 30) {
      setError('Nazwa użytkownika musi mieć od 3 do 30 znaków.');
      return;
    }

    // Walidacja hasła
    if (password.length < 8 || password.length > 72) {
      setError('Hasło musi mieć od 8 do 72 znaków.');
      return;
    }

    // Potwierdzenie hasła
    if (password !== confirmPassword) {
      setError('Podane hasła nie są identyczne.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://localhost:8080/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: username.trim(),
            email: email.trim(),
            password,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        if (response.status === 409) {
          throw new Error('Konto z tym adresem email już istnieje.');
        }

        if (response.status === 400) {
          const fieldErrors = errorData?.errors;

          if (fieldErrors && typeof fieldErrors === 'object') {
            throw new Error(
              Object.values(fieldErrors).join(' ')
            );
          }

          throw new Error(
            errorData?.message || 'Nieprawidłowe dane rejestracji.'
          );
        }

        throw new Error('Nie udało się utworzyć konta.');
      }


      // Przekierowanie po udanej rejestracji
      navigate('/login', {
        replace: true,
        state: { message: 'Konto zostało utworzone. Możesz się zalogować.' },
      });

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Nie udało się połączyć z serwerem.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Utwórz konto w Task Manager</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Nazwa użytkownika</label>
            <input
              id="username"
              type="text"
              placeholder="Twoja nazwa"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={30}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Hasło</label>
            <input
              id="password"
              type="password"
              placeholder="Minimum 8 znaków"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Potwierdź hasło</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Wpisz hasło ponownie"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

        {success && (
        <div className="auth-success" role="status">
            {success}
        </div>
        )}
          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Tworzenie konta...' : 'Zarejestruj się'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Masz już konto?{' '}
            <Link to="/login">Zaloguj się</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
