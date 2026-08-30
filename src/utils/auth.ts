import { type User } from '../types';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

/** Сохранить токен и пользователя */
export const setAuthData = (token: string, user: User): void => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/** Получить токен */
export const getToken = (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
};

/** Получить пользователя */
export const getUser = (): User | null => {
    const userStr = localStorage.getItem(USER_KEY);
    if (!userStr) return null;
    try {
        return JSON.parse(userStr);
    } catch {
        return null;
    }
};

/** Проверить, авторизован ли пользователь */
export const isAuthenticated = (): boolean => {
    return !!getToken();
};

/** Выйти (очистить данные) */
export const logout = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};