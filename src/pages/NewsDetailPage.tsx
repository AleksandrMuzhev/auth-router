import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getToken, logout } from '../utils/auth';
import { type NewsItem } from '../types';

const API_URL = 'http://localhost:7070/private/news';

const NewsDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [newsItem, setNewsItem] = useState<NewsItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchNewsItem = async () => {
            try {
                setLoading(true);
                setError(null);

                const token = getToken();
                if (!token) {
                    navigate('/');
                    return;
                }

                const response = await fetch(`${API_URL}/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (response.status === 401) {
                    logout();
                    navigate('/');
                    return;
                }

                if (response.status === 404) {
                    setError('Новость не найдена');
                    return;
                }

                if (!response.ok) {
                    throw new Error('Ошибка загрузки новости');
                }

                const data = await response.json();
                setNewsItem(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Ошибка загрузки');
            } finally {
                setLoading(false);
            }
        };

        fetchNewsItem();
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="news-detail-page">
                <div className="loading">⏳ Загрузка...</div>
            </div>
        );
    }

    if (error || !newsItem) {
        return (
            <div className="news-detail-page">
                <div className="not-found">
                    <h1>404</h1>
                    <p>{error || 'Новость не найдена'}</p>
                    <Link to="/news" className="btn-back">← Вернуться к новостям</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="news-detail-page">
            <header className="news-header">
                <h1>📰 Новость</h1>
                <div className="user-profile">
                    <Link to="/news" className="btn-back">← Назад</Link>
                </div>
            </header>

            <div className="news-detail-card">
                <img src={newsItem.image} alt={newsItem.title} className="news-detail-image" />
                <div className="news-detail-content">
                    <h2 className="news-detail-title">{newsItem.title}</h2>
                    <p className="news-detail-text">{newsItem.content}</p>
                </div>
            </div>
        </div>
    );
};

export default NewsDetailPage;