import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../api/client.js';

const EMPTY_FORM = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'MEDIUM',
  taskStatus: 'IN_PROGRESS',
  employeeId: '',
};

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DEFERRED', 'CANCELLED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

export default function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [tasksRes, usersRes] = await Promise.all([
        adminApi.getTasks(),
        adminApi.getUsers(),
      ]);
      setTasks(tasksRes.data);
      setUsers(usersRes.data);
    } catch {
      setError('Failed to load tasks or employees.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) {
      loadData();
      return;
    }
    const { data } = await adminApi.searchTasks(search.trim());
    setTasks(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      employeeId: Number(form.employeeId),
    };
    try {
      if (editingId) {
        await adminApi.updateTask(editingId, payload);
      } else {
        await adminApi.createTask(payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadData();
    } catch {
      setError('Failed to save task.');
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title || '',
      description: task.description || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      priority: task.priority || 'MEDIUM',
      taskStatus: task.taskStatus || 'IN_PROGRESS',
      employeeId: String(task.employeeId || ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await adminApi.deleteTask(id);
    loadData();
  };

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>
      {error && <div className="error">{error}</div>}

      <div className="card">
        <h3>{editingId ? 'Update Task' : 'Create Task'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Assign Employee</label>
              <select
                required
                value={form.employeeId}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              >
                <option value="">Select employee</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            {editingId && (
              <div className="form-group">
                <label>Status</label>
                <select
                  value={form.taskStatus}
                  onChange={(e) => setForm({ ...form, taskStatus: e.target.value })}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="btn-row">
            <button type="submit">{editingId ? 'Save Changes' : 'Create Task'}</button>
            {editingId && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="toolbar">
        <h2>All Tasks ({tasks.length})</h2>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
          <input
            style={{ width: '240px' }}
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
          {search && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setSearch('');
                loadData();
              }}
            >
              Reset
            </button>
          )}
        </form>
      </div>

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
              Assigned to: <strong>{task.employeeName}</strong>
            </div>
            <div className="meta">
              Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
            </div>
            <div className="btn-row">
              <Link to={`/tasks/${task.id}`}>
                <button className="secondary">View &amp; Comments</button>
              </Link>
              <button onClick={() => handleEdit(task)}>Edit</button>
              <button className="danger" onClick={() => handleDelete(task.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
