import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import { StatCard, StatusBadge, TableSkeleton, EmptyState, CardSkeleton } from '../../components/shared/index.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

export default function EmployeeDashboard() {
  const { user, todayAttendance, fetchTodayAttendance } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkLoading, setCheckLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard/employee/stats');
      setStats(data);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleCheckIn = async () => {
    setCheckLoading(true);
    try {
      await api.post('/attendance/check-in');
      toast.success('✅ Checked in successfully!');
      await fetchTodayAttendance();
      fetchStats();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckLoading(true);
    try {
      await api.post('/attendance/check-out');
      toast.success('👋 Checked out successfully!');
      await fetchTodayAttendance();
      fetchStats();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Check-out failed');
    } finally {
      setCheckLoading(false);
    }
  };

  const totalAttendance = stats?.attendanceStats?.reduce((s, i) => s + i.value, 0) || 0;

  return (
    <Layout title="My Dashboard">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Check-in card */}
        <div className="checkin-card fade-in-up">
          <div>
            <div className="checkin-time" style={{color: 'var(--text-1)'}}>{format(currentTime, 'HH:mm:ss')}</div>
            <div className="checkin-date" style={{color: 'var(--text-1)'}}>{format(currentTime, 'EEEE, MMMM d, yyyy')}</div>
            <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap',  }}>
              {todayAttendance ? (
                <>
                  <span className="tag">🕐 In: {format(new Date(todayAttendance.checkIn), 'HH:mm')}</span>
                  {todayAttendance.checkOut && <span className="tag">🕕 Out: {format(new Date(todayAttendance.checkOut), 'HH:mm')}</span>}
                  <StatusBadge status={todayAttendance.status} />
                </>
              ) : (
                <span style={{ fontSize: 13, color: 'var(--text-1)' }}>You haven't checked in today</span>
              )}
            </div>
          </div>
          <div className="checkin-status">
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: 'var(--text-1)', marginBottom: 6 }}>
                {todayAttendance?.checkIn && !todayAttendance?.checkOut ? '🟢 Shift in progress' : !todayAttendance ? '⚪ Not started' : '🔵 Shift completed'}
              </div>
            </div>
            {!todayAttendance && (
              <button className="btn btn-success" onClick={handleCheckIn} disabled={checkLoading}>
                {checkLoading ? <><span className="spinner" /> Checking in...</> : '🟢 Check In'}
              </button>
            )}
            {todayAttendance && !todayAttendance.checkOut && (
              <button className="btn btn-danger" onClick={handleCheckOut} disabled={checkLoading}>
                {checkLoading ? <><span className="spinner" /> Checking out...</> : '🔴 Check Out'}
              </button>
            )}
            {todayAttendance?.checkOut && (
              <span className="badge badge-success" style={{ fontSize: 12, padding: '6px 14px' }}>✅ Shift Completed</span>
            )}
          </div>
        </div>

        {/* Stats */}
        {loading ? <CardSkeleton count={4} /> : (
          <div className="stats-grid-4">
            <StatCard icon="✅" label="Present Days" value={stats?.attendanceStats?.[0]?.value ?? 0} iconBg="linear-gradient(135deg,#10b981,#059669)" />
            <StatCard icon="⏰" label="Late Arrivals" value={stats?.attendanceStats?.[1]?.value ?? 0} iconBg="linear-gradient(135deg,#f59e0b,#d97706)" />
            <StatCard icon="🌗" label="Half Days" value={stats?.attendanceStats?.[2]?.value ?? 0} iconBg="linear-gradient(135deg,#3b82f6,#2563eb)" />
            <StatCard icon="📋" label="Pending Leaves" value={stats?.leaveStats?.[1]?.value ?? 0} iconBg="linear-gradient(135deg,#8b5cf6,#7c3aed)" />
          </div>
        )}

        {/* Charts */}
        {!loading && stats && (
          <div className="charts-grid">
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>📊 Attendance Overview</h3>
              {totalAttendance === 0 ? (
                <EmptyState icon="📊" title="No attendance data" message="Start marking attendance to see your stats" />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={stats.attendanceStats} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}>
                      {stats.attendanceStats.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>📋 Leave Summary</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.leaveStats} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-2)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-2)' }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {stats.leaveStats.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Recent activity */}
        {!loading && stats && (
          <div className="charts-grid">
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>🕐 Recent Attendance</h3>
              {stats.recentAttendance?.length === 0 ? <EmptyState icon="📭" title="No records" message="No attendance records yet" /> : (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Date</th><th>Check In</th><th>Check Out</th><th>Status</th></tr></thead>
                    <tbody>
                      {stats.recentAttendance?.map(r => (
                        <tr key={r._id}>
                          <td>{r.date}</td>
                          <td>{r.checkIn ? format(new Date(r.checkIn), 'HH:mm') : '—'}</td>
                          <td>{r.checkOut ? format(new Date(r.checkOut), 'HH:mm') : '—'}</td>
                          <td><StatusBadge status={r.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>📋 Recent Leave Requests</h3>
              {stats.recentLeaves?.length === 0 ? <EmptyState icon="📭" title="No leaves" message="No leave requests yet" /> : (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Type</th><th>From</th><th>To</th><th>Status</th></tr></thead>
                    <tbody>
                      {stats.recentLeaves?.map(l => (
                        <tr key={l._id}>
                          <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.leaveType}</td>
                          <td>{format(new Date(l.startDate), 'MMM d')}</td>
                          <td>{format(new Date(l.endDate), 'MMM d')}</td>
                          <td><StatusBadge status={l.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
