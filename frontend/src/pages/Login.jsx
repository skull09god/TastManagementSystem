import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/client.js';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await authApi.login(form);
      localStorage.setItem('jwt', data.jwt);
      localStorage.setItem('userId', String(data.userId));
      localStorage.setItem('userRole', data.userRole);
      navigate(data.userRole === 'ADMIN' ? '/admin' : '/employee');
    } catch (err) {
      setError(err.response?.data || 'Invalid email or password');
    }
  };

  return (
    <div className="auth-box card">
      <h2>Login</h2>
      {error && <div className="error">{String(error)}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="admin@test.com"
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Enter password"
          />
        </div>
        <button type="submit" style={{ width: '100%' }}>Login</button>
      </form>
      <p className="meta" style={{ marginTop: '14px' }}>
        Don&apos;t have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
}
