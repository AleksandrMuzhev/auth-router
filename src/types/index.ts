/** Тип для пользователя */
export interface User {
    id: string;
    login: string;
    name: string;
    avatar: string;
}

/** Тип для новости */
export interface NewsItem {
    id: string;
    title: string;
    image: string;
    content: string;
}

/** Тип для ответа авторизации */
export interface AuthResponse {
    token: string;
}

/** Тип для пропсов ProtectedRoute */
export interface ProtectedRouteProps {
    children: React.ReactNode;
}