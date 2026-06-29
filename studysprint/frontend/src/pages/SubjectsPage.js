import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSubjects, createSubject, updateSubject, deleteSubject } from '../features/subjects/subjectsSlice';

const COLORS = ['#7c6af7', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#a78bfa', '#f472b6', '#fb923c'];

function SubjectModal({ subject, onClose, onSave }) {
  const [form, setForm] = useState(subject || { name: '', color: COLORS[0], description: '' });
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card" style={{ width: 420 }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>{subject ? 'Edit Subject' : 'New Subject'}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Mathematics" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Optional description" />
          </div>
          <div className="form-group">
            <label>Color</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLORS.map((c) => (
                <button key={c} onClick={() => setForm({ ...form, color: c })}
                  style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.color === c ? '3px solid white' : '3px solid transparent', transition: 'border 0.1s' }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={() => onSave(form)} disabled={!form.name.trim()}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SubjectsPage() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.subjects);
  const [modal, setModal] = useState(null); // null | 'new' | subject object

  useEffect(() => { dispatch(fetchSubjects()); }, [dispatch]);

  const handleSave = async (form) => {
    if (modal === 'new') await dispatch(createSubject(form));
    else await dispatch(updateSubject({ id: modal.id, ...form }));
    setModal(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this subject?')) dispatch(deleteSubject(id));
  };

  return (
    <div>
      <div className="page-header">
        <h1>Subjects</h1>
        <button className="btn btn-primary" onClick={() => setModal('new')}>+ New Subject</button>
      </div>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><div className="spinner" /></div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', paddingTop: 80, color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📚</div>
          <div style={{ fontSize: 16, marginBottom: 8 }}>No subjects yet</div>
          <div style={{ fontSize: 14, marginBottom: 20 }}>Create your first subject to organize your study tasks.</div>
          <button className="btn btn-primary" onClick={() => setModal('new')}>Add Subject</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {items.map((subject) => (
            <div key={subject.id} className="card" style={{ borderLeft: `4px solid ${subject.color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{subject.name}</div>
                  {subject.description && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{subject.description}</div>}
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>{subject.task_count} task{subject.task_count !== 1 ? 's' : ''}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => setModal(subject)}>Edit</button>
                  <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleDelete(subject.id)}>Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {modal && <SubjectModal subject={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />}
    </div>
  );
}
