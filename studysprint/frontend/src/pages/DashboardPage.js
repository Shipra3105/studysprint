import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchDashboard } from '../features/dashboard/dashboardSlice';

function StatCard({ label, value, sub, color }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 32, fontWeight: 800, color: color || 'var(--accent-light)' }}>{value}</div>
      <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 13 }}>
        <div style={{ color: 'var(--text-muted)' }}>{label}</div>
        <div style={{ color: 'var(--accent-light)', fontWeight: 600 }}>{payload[0].value} min</div>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((s) => s.dashboard);

  useEffect(() => { dispatch(fetchDashboard()); }, [dispatch]);

  if (loading || !stats) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <button className="btn btn-ghost" onClick={() => dispatch(fetchDashboard())} style={{ fontSize: 13 }}>Refresh</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Focus Time" value={formatTime(stats.total_focus_seconds)} sub="all time" color="var(--accent-light)" />
        <StatCard label="Today's Focus" value={formatTime(stats.today_focus_seconds)} sub="today" color="var(--success)" />
        <StatCard label="Tasks Completed" value={stats.completed_tasks} sub={`of ${stats.total_tasks} total`} color="var(--warning)" />
        <StatCard label="Completion Rate" value={stats.total_tasks ? `${Math.round(stats.completed_tasks / stats.total_tasks * 100)}%` : '—'} sub="overall" color="var(--danger)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>Weekly Focus (minutes)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.weekly_data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="minutes" fill="var(--accent)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Recent Sessions</div>
          {stats.recent_sessions.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', paddingTop: 40 }}>No sessions yet. Start the timer!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {stats.recent_sessions.map((s) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{s.task_title || 'Free session'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(s.completed_at).toLocaleDateString()}</div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--accent-light)', fontWeight: 600 }}>{formatTime(s.duration)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
