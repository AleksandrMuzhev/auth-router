import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../utils/auth';
import { type ProtectedRouteProps } from '../types';

/**
 * Компонент для защиты маршрутов.
 * Если пользователь не авторизован - редирект на главную.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    if (!isAuthenticated()) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;