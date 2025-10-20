// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { getMe, logout } from '../services/authService';
import type { User } from '../types';

const Dashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async (): Promise<void> => {
      try {
        const data: User = await getMe();
        setUser(data);
      } catch (err) {
        logout();
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  if (loading) return <div className="container mt-5">Loading...</div>;

  return (
    <div className="container mt-5">
      <h1>Dashboard</h1>
      {user && (
        <div className="card">
          <div className="card-body">
            <h5>Xin chào, {user.name}!</h5>
            <p>Email: {user.email}</p>
            <p>Roles: {user.roles?.join(', ') || 'User'}</p>
            <a href="/users" className="btn btn-info me-2">Xem Users</a>
            <button onClick={logout} className="btn btn-danger">Logout</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;