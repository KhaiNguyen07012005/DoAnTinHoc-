export interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];  
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface ApiError {
  message: string | string[];
  statusCode: number;
  error: string;
}