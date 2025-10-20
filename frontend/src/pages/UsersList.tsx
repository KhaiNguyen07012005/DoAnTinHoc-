// src/pages/UsersList.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import type { User } from '../types';
import '../styles/UsersList.scss'; 

type UserWithRoles = Omit<User, 'roles'> & {
  roles: { name: string }[];
};

const UsersList: React.FC = () => {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async (): Promise<void> => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          throw new Error('No token found. Please login again.');
        }
        const response = await axios.get<UserWithRoles[]>('http://localhost:3000/api/v1/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(response.data);
      } catch (err: any) {
        console.error('Lỗi fetch users:', err);
        const msg = Array.isArray(err.response?.data?.message)
          ? err.response.data.message.join(', ')
          : err.response?.data?.message || 'Lỗi tải dữ liệu users';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="users-page">
        <div className="loading-container">
          <p>Đang tải danh sách users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <h1>Danh sách Users</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </div>

      {error && (
        <div className="error-alert">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Thử lại</button>
        </div>
      )}

      {users.length === 0 && !error ? (
        <div className="empty-state">
          <p>Chưa có users nào. Hãy thêm user mới!</p>
        </div>
      ) : (
        <ul className="users-list">
          {users.map((user) => (
            <li key={user.id} className="user-item">
              <div className="user-info">
                <strong>{user.name}</strong> - {user.email}
                <br />
                <small className="user-roles">Roles: {user.roles?.map(r => r.name).join(', ') || 'None'}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default UsersList;