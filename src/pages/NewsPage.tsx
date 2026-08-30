import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getToken, getUser, logout } from '../utils/auth';
import { type NewsItem, type User } from '../types';

const API_URL = 'http://localhost:7070/private/news';

const NewsPage: React.FC = () => {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const navigate = useNavigate();

    const fetchNews = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = getToken();
            if (!token) {
                throw new Error('Не авторизован');
            }

            const response = await fetch(API_URL, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                logout();
                navigate('/');
                return;
            }

            if (!response.ok) {
                throw new Error('Ошибка загрузки новостей');
            }

            const data = await response.json();
            setNews(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ошибка загрузки');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const currentUser = getUser();
        setUser(currentUser);

        if (!currentUser) {
            navigate('/');
            return;
        }

        fetchNews();
    }, [navigate]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    if (loading) {
        return (
            <div className="news-page">
                <div className="loading">⏳ Загрузка новостей...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="news-page">
                <div className="error">❌ {error}</div>
                <button className="btn-retry" onClick={fetchNews}>🔄 Повторить</button>
            </div>
        );
    }

    return (
        <div className="news-page">
            <header className="news-header">
                <h1>📰 Новости</h1>
                <div className="user-profile">
                    {user && (
                        <>
                            <img src={user.avatar} alt={user.name} className="user-avatar" />
                            <span className="user-name">{user.name}</span>
                        </>
                    )}
                    <button className="btn-logout" onClick={handleLogout}>
                        Выйти
                    </button>
                </div>
            </header>

            <div className="news-grid">
                {news.length === 0 ? (
                    <div className="empty">Нет новостей</div>
                ) : (
                    news.map((item) => (
                        <Link to={`/news/${item.id}`} key={item.id} className="news-card-link">
                            <div className="news-card">
                                <img src={item.image} alt={item.title} className="news-image" />
                                <div className="news-content">
                                    <h3 className="news-title">{item.title}</h3>
                                    <p className="news-preview">
                                        {item.content.slice(0, 100)}...
                                    </p>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
};

export default NewsPage;