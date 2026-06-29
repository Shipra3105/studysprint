import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTasks, createTask, updateTask, deleteTask, toggleTask, setFilters, clearFilters } from '../features/tasks/tasksSlice';
import { fetchSubjects } from '../features/subjects/subjectsSlice';

function TaskModal({ task, subjects, onClose, onSave }) {
  const [form, setForm] = useState(task || { title: '', description: '', subject: '', priority: 'medium', due_date: '' });
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card" style={{ width: 460 }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>{task ? 'Edit Task' : 'New Task'}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Optional details" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Subject</label>
              <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                <option value="">None</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={() => onSave(form)} disabled={!form.title.trim()}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const dispatch = useDispatch();
  const { items, loading, filters } = useSelector((s) => s.tasks);
  const { items: subjects } = useSelector((s) => s.subjects);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    dispatch(fetchSubjects());
    const params = {};
    if (filters.subject) params.subject = filters.subject;
    if (filters.priority) params.priority = filters.priority;
    if (filters.completed !== '') params.completed = filters.completed;
    if (filters.due_date) params.due_date = filters.due_date;
    dispatch(fetchTasks(params));
  }, [dispatch, filters]);

  const handleSave = async (form) => {
    const data = { ...form, subject: form.subject || null, due_date: form.due_date || null };
    if (modal === 'new') await dispatch(createTask(data));
    else await dispatch(updateTask({ id: modal.id, ...data }));
    setModal(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this task?')) dispatch(deleteTask(id));
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="page-header">
        <h1>Tasks</h1>
        <button className="btn btn-primary" onClick={() => setModal('new')}>+ New Task</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <select style={{ width: 'auto', minWidth: 140 }} value={filters.subject} onChange={(e) => dispatch(setFilters({ subject: e.target.value }))}>
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select style={{ width: 'auto', minWidth: 130 }} value={filters.priority} onChange={(e) => dispatch(setFilters({ priority: e.target.value }))}>
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select style={{ width: 'auto', minWidth: 140 }} value={filters.completed} onChange={(e) => dispatch(setFilters({ completed: e.target.value }))}>
          <option value="">All Status</option>
          <option value="false">Incomplete</option>
          <option value="true">Completed</option>
        </select>
        <input type="date" style={{ width: 'auto' }} value={filters.due_date} onChange={(e) => dispatch(setFilters({ due_date: e.target.value }))} />
        <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => dispatch(clearFilters())}>Clear filters</button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" /></div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', paddingTop: 80, color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
          <div style={{ fontSize: 16, marginBottom: 8 }}>No tasks found</div>
          <button className="btn btn-primary" onClick={() => setModal('new')}>Add Task</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map((task) => {
            const isOverdue = !task.completed && task.due_date && task.due_date < today;
            return (
              <div key={task.id} className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: 14, opacity: task.completed ? 0.6 : 1 }}>
                <input type="checkbox" checked={task.completed} onChange={(e) => dispatch(toggleTask({ id: task.id, completed: e.target.checked }))}
                  style={{ width: 18, height: 18, marginTop: 2, cursor: 'pointer', accentColor: 'var(--accent)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    {task.subject_name && <span className="tag" style={{ background: 'var(--surface2)', color: 'var(--text-muted)', fontSize: 12 }}>{task.subject_name}</span>}
                    {isOverdue && <span className="badge" style={{ background: 'rgba(248,113,113,0.15)', color: 'var(--danger)' }}>Overdue</span>}
                  </div>
                  {task.description && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{task.description}</div>}
                  {task.due_date && <div style={{ fontSize: 12, color: isOverdue ? 'var(--danger)' : 'var(--text-muted)', marginTop: 4 }}>Due: {task.due_date}</div>}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => setModal(task)}>Edit</button>
                  <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleDelete(task.id)}>Del</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {modal && <TaskModal task={modal === 'new' ? null : modal} subjects={subjects} onClose={() => setModal(null)} onSave={handleSave} />}
    </div>
  );
}
