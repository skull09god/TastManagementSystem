import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('jwt');
  const role = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div>
        <strong style={{ fontSize: '16px' }}>Task Management System</strong>
        {token && role === 'ADMIN' && <Link to="/admin">Dashboard</Link>}
        {token && role === 'EMPLOYEE' && <Link to="/employee">My Tasks</Link>}
      </div>
      <div>
        {!token ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        ) : (
          <>
            <span style={{ fontSize: '13px', color: '#94a3b8', marginRight: '12px' }}>
              {role}
            </span>
            <button className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
