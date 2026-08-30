import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setAuthData } from '../utils/auth';
import { type User } from '../types';

const API_URL = 'http://localhost:7070/auth';

const LoginPage: React.FC = () => {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ login, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Ошибка авторизации');
            }

            // Получаем данные пользователя
            const userResponse = await fetch('http://localhost:7070/private/me', {
                headers: {
                    'Authorization': `Bearer ${data.token}`,
                },
            });

            if (!userResponse.ok) {
                throw new Error('Не удалось получить данные пользователя');
            }

            const user: User = await userResponse.json();
            setAuthData(data.token, user);

            navigate('/news');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ошибка входа');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>🔐 Вход</h1>
                <p className="login-subtitle">Войдите в систему для просмотра новостей</p>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="username">Логин</label>
                        <input
                            id="username"
                            type="text"
                            value={login}
                            onChange={(e) => setLogin(e.target.value)}
                            placeholder="Введите логин"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Пароль</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Введите пароль"
                            required
                            disabled={loading}
                        />
                    </div>

                    {error && <div className="login-error">❌ {error}</div>}

                    <button type="submit" className="btn-login" disabled={loading}>
                        {loading ? '⏳ Вход...' : '🚀 Войти'}
                    </button>
                </form>

                <div className="login-hint">
                    <p>Тестовые данные:</p>
                    <code>username: vasya</code>
                    <code>password: password</code>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;