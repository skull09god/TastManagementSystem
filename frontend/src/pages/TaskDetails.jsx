import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminApi, employeeApi } from '../api/client.js';

export default function TaskDetails() {
  const { id } = useParams();
  const role = localStorage.getItem('userRole');
  const api = role === 'ADMIN' ? adminApi : employeeApi;

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [taskRes, commentsRes] = await Promise.all([
        api.getTaskById(id),
        api.getComments(id),
      ]);
      setTask(taskRes.data);
      setComments(commentsRes.data);
    } catch {
      setError('Failed to load task details.');
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      await api.addComment(id, content.trim());
      setContent('');
      loadAll();
    } catch {
      setError('Failed to post comment.');
    }
  };

  if (!task) {
    return (
      <div className="container">
        {error ? <div className="error">{error}</div> : <p>Loading task...</p>}
      </div>
    );
  }

  return (
    <div className="container">
      <Link to={role === 'ADMIN' ? '/admin' : '/employee'}>
        &larr; Back to Dashboard
      </Link>

      <div className="card" style={{ marginTop: '14px' }}>
        <div>
          <span className="badge status">{task.taskStatus}</span>
          <span className={`badge ${task.priority === 'HIGH' ? 'priority-high' : ''}`}>
            {task.priority}
          </span>
        </div>
        <h2 style={{ marginTop: '10px' }}>{task.title}</h2>
        <p>{task.description}</p>
        <div className="meta">
          Assigned to: <strong>{task.employeeName}</strong> &middot; Due:{' '}
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
        </div>
      </div>

      <div className="card">
        <h3>Post a Comment</h3>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleComment}>
          <div className="form-group">
            <textarea
              rows={3}
              required
              placeholder="Write an update or note..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
          <button type="submit">Publish Comment</button>
        </form>
      </div>

      <div className="card">
        <h3>Comments ({comments.length})</h3>
        {comments.length === 0 ? (
          <p className="meta">No comments yet.</p>
        ) : (
          comments.map((c) => (
            <div className="comment-item" key={c.id}>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>
                {c.postedBy}{' '}
                <span className="meta" style={{ fontWeight: 400 }}>
                  &middot; {c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}
                </span>
              </div>
              <p style={{ marginTop: '4px', fontSize: '14px' }}>{c.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
