import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { start, pause, reset, tick, setDuration, setSelectedTask, sessionComplete } from '../features/timer/timerSlice';
import { createSession } from '../features/sessions/sessionsSlice';
import { fetchTasks } from '../features/tasks/tasksSlice';

const PRESETS = [
  { label: '25 min', seconds: 25 * 60 },
  { label: '45 min', seconds: 45 * 60 },
  { label: '60 min', seconds: 60 * 60 },
  { label: '5 min break', seconds: 5 * 60 },
];

function formatTimer(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

export default function TimerPage() {
  const dispatch = useDispatch();
  const timer = useSelector((s) => s.timer);
  const { items: tasks } = useSelector((s) => s.tasks);
  const intervalRef = useRef(null);
  const progress = timer.remaining / timer.duration;

  useEffect(() => { dispatch(fetchTasks({ completed: false })); }, [dispatch]);

  useEffect(() => {
    if (timer.isRunning) {
      intervalRef.current = setInterval(() => {
        dispatch(tick());
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [timer.isRunning, dispatch]);

  useEffect(() => {
    if (timer.remaining === 0 && timer.isRunning) {
      clearInterval(intervalRef.current);
      // Save session
      dispatch(createSession({ task: timer.selectedTask || null, duration: timer.duration }));
      dispatch(sessionComplete());
      // Browser notification
      if (Notification.permission === 'granted') {
        new Notification('StudySprint', { body: 'Focus session complete! Great work.' });
      }
    }
  }, [timer.remaining, timer.isRunning, timer.duration, timer.selectedTask, dispatch]);

  useEffect(() => {
    if (Notification.permission === 'default') Notification.requestPermission();
  }, []);

  const size = 260;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div>
      <div className="page-header">
        <h1>Pomodoro Timer</h1>
        <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{timer.completedSessions} session{timer.completedSessions !== 1 ? 's' : ''} completed</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28 }}>
        {/* Timer */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 32px' }}>
          {/* Presets */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 40 }}>
            {PRESETS.map((p) => (
              <button key={p.label} className="btn btn-ghost" style={{ fontSize: 13, padding: '7px 14px', background: timer.duration === p.seconds ? 'var(--accent-glow)' : 'transparent', borderColor: timer.duration === p.seconds ? 'var(--accent)' : 'var(--border)', color: timer.duration === p.seconds ? 'var(--accent-light)' : 'var(--text-muted)' }}
                onClick={() => dispatch(setDuration(p.seconds))}>
                {p.label}
              </button>
            ))}
          </div>

          {/* Circle */}
          <div style={{ position: 'relative', width: size, height: size, marginBottom: 36 }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent)" strokeWidth={stroke}
                strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 52, fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: '-2px' }}>{formatTimer(timer.remaining)}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                {timer.isRunning ? 'Focusing…' : timer.remaining === timer.duration ? 'Ready' : 'Paused'}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: 12 }}>
            {!timer.isRunning ? (
              <button className="btn btn-primary" style={{ padding: '12px 32px', fontSize: 16 }} onClick={() => dispatch(start())}>
                {timer.remaining === timer.duration ? '▶ Start' : '▶ Resume'}
              </button>
            ) : (
              <button className="btn btn-ghost" style={{ padding: '12px 32px', fontSize: 16 }} onClick={() => dispatch(pause())}>⏸ Pause</button>
            )}
            <button className="btn btn-ghost" style={{ padding: '12px 20px', fontSize: 16 }} onClick={() => dispatch(reset())}>↺ Reset</button>
          </div>
        </div>

        {/* Task selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Studying for…</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
              <button style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid', background: !timer.selectedTask ? 'var(--accent-glow)' : 'transparent', borderColor: !timer.selectedTask ? 'var(--accent)' : 'var(--border)', color: !timer.selectedTask ? 'var(--accent-light)' : 'var(--text-muted)', fontSize: 13, cursor: 'pointer' }}
                onClick={() => dispatch(setSelectedTask(null))}>
                Free session
              </button>
              {tasks.filter(t => !t.completed).map((task) => (
                <button key={task.id} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid', background: timer.selectedTask === task.id ? 'var(--accent-glow)' : 'transparent', borderColor: timer.selectedTask === task.id ? 'var(--accent)' : 'var(--border)', color: timer.selectedTask === task.id ? 'var(--accent-light)' : 'var(--text)', fontSize: 13, cursor: 'pointer' }}
                  onClick={() => dispatch(setSelectedTask(task.id))}>
                  <div style={{ fontWeight: 500 }}>{task.title}</div>
                  {task.subject_name && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{task.subject_name}</div>}
                </button>
              ))}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>How it works</div>
              Pick a task, start the timer, and focus for the full session. When done, the session is saved automatically and appears in your dashboard.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
