import { jwtDecode } from 'jwt-decode';
// import type { User } from '../types';

export const isLoggedIn = (): boolean => {
  const token = localStorage.getItem('accessToken');
  if (!token) return false;
  try {
    const decoded: any = jwtDecode(token);
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

export const logout = (): void => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  window.location.href = '/login';
};

export const getToken = (): string | null => localStorage.getItem('accessToken');