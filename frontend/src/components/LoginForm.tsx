// src/components/LoginForm.tsx
import React, { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, register } from '../services/authService';
import type { LoginDto, RegisterDto } from '../types';
import '../styles/LoginForm.scss'

interface LoginFormProps {
  isRegister?: boolean;
}

const LoginForm: React.FC<LoginFormProps> = ({ isRegister = false }) => {
  const [formData, setFormData] = useState<LoginDto & { name?: string }>({
    email: '',
    password: '',
    ...(isRegister && { name: '' }),
  });
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        const regData: RegisterDto = {
          name: formData.name!,
          email: formData.email,
          password: formData.password,
        };
        await register(regData);
        alert('Đăng ký thành công! Hãy đăng nhập.');
        navigate('/login');
      } else {
        await login({ email: formData.email, password: formData.password });
        navigate('/dashboard');
      }
    } catch (err: any) {
      const msg = Array.isArray(err.response?.data?.message)
        ? err.response.data.message.join(', ')
        : err.response?.data?.message || 'Lỗi xảy ra!';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>{isRegister ? 'Đăng ký tài khoản' : 'Đăng nhập'}</h2>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <input
                type="text"
                name="name"
                placeholder="Tên đầy đủ"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
          )}
          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Mật khẩu (ít nhất 6 ký tự)"
              value={formData.password}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Đang xử lý...' : (isRegister ? 'Đăng ký' : 'Đăng nhập')}
          </button>
          {error && <div className="error-alert">{error}</div>}
        </form>
        <p className="switch-link">
          {isRegister ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Đăng nhập ngay' : 'Đăng ký'}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;