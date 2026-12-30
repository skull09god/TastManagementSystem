import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeeApi } from '../api/client.js';

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DEFERRED', 'CANCELLED'];

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    try {
      const { data } = await employeeApi.getTasks();
      setTasks(data);
    } catch {
      setError('Failed to load your tasks.');
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await employeeApi.updateStatus(id, status);
      loadTasks();
    } catch {
      setError('Failed to update status.');
    }
  };

  return (
    <div className="container">
      <h1>My Assigned Tasks ({tasks.length})</h1>
      {error && <div className="error">{error}</div>}
      {tasks.length === 0 ? (
        <div className="card">No tasks assigned yet.</div>
      ) : (
        <div className="grid">
          {tasks.map((task) => (
            <div className="card" key={task.id}>
              <div>
                <span className="badge status">{task.taskStatus}</span>
                <span className={`badge ${task.priority === 'HIGH' ? 'priority-high' : ''}`}>
                  {task.priority}
                </span>
              </div>
              <h3 style={{ marginTop: '10px' }}>{task.title}</h3>
              <p style={{ fontSize: '14px', color: '#475569' }}>{task.description}</p>
              <div className="meta">
                Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
              </div>
              <div className="form-group" style={{ marginTop: '12px' }}>
                <label>Update Status</label>
                <select
                  value={task.taskStatus}
                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <Link to={`/tasks/${task.id}`}>
                <button className="secondary">View Details &amp; Comments</button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
