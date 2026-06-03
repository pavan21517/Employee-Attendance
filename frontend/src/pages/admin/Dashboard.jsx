import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import { StatCard, StatusBadge, TableSkeleton, EmptyState, CardSkeleton } from '../../components/shared/index.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line,
} from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // stores leave ID being processed

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard/admin/stats');
      setStats(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleLeaveAction = async (leaveId, status) => {
    setActionLoading(leaveId);
    try {
      await api.patch(`/leaves/admin/${leaveId}/action`, {
        status,
        adminRemarks: `Processed via Quick Actions on Dashboard by ${user?.name}`
      });
      toast.success(`Leave request ${status.toLowerCase()} successfully!`);
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update leave request');
    } finally {
      setActionLoading(null);
    }
  };

  const attendanceTotal = stats?.charts?.attendancePieData?.reduce((acc, curr) => acc + curr.value, 0) || 0;

  return (
    <Layout title={`${user?.role === 'admin' ? `${user?.department} ` : ''}Admin Dashboard`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Welcome Banner */}
        <div className="card fade-in-up" style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
          color: '#ffffff',
          padding: 24,
          borderRadius: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          border: 'none',
          boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)'
        }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Welcome back, {user?.name}!</h2>
            <p style={{ opacity: 0.9, fontSize: 14 }}>
              Here is the summary of today's attendance and pending requests in the {user?.department || 'organization'}.
            </p>
          </div>
          <div style={{
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(10px)',
            padding: '8px 16px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 600,
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            📅 {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </div>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <CardSkeleton count={4} />
        ) : (
          <div className="stats-grid-4">
            <StatCard
              icon="👥"
              label="Total Employees"
              value={stats?.cards?.totalEmployees ?? 0}
              iconBg="linear-gradient(135deg, #6366f1, #4f46e5)"
            />
            <StatCard
              icon="✅"
              label="Present Today"
              value={stats?.cards?.presentToday ?? 0}
              iconBg="linear-gradient(135deg, #10b981, #059669)"
            />
            <StatCard
              icon="⏰"
              label="Late Arrivals"
              value={stats?.cards?.lateToday ?? 0}
              iconBg="linear-gradient(135deg, #f59e0b, #d97706)"
            />
            <StatCard
              icon="📋"
              label="Pending Leaves"
              value={stats?.cards?.pendingLeaves ?? 0}
              iconBg="linear-gradient(135deg, #ec4899, #db2777)"
            />
          </div>
        )}

        {/* Visual Charts */}
        {!loading && stats && (
          <div className="charts-grid">
            {/* Attendance Breakdown */}
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>📊 Today's Attendance</h3>
              {attendanceTotal === 0 ? (
                <EmptyState
                  icon="📊"
                  title="No Attendance Registered"
                  message="No records marked for today yet."
                />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={stats.charts.attendancePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                    >
                      {stats.charts.attendancePieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Attendance Monthly Trend */}
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>📈 Attendance Trends</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={stats.charts.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-2)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-2)' }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="present" stroke="#10b981" name="Present" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="late" stroke="#f59e0b" name="Late" strokeWidth={2} />
                  <Line type="monotone" dataKey="absent" stroke="#ef4444" name="Absent" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Quick Actions & Activity Lists */}
        {!loading && stats && (
          <div className="charts-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))' }}>
            
            {/* Quick Leave Processing */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-2)' }}>📋 Pending Leave Requests</h3>
                <span className="badge badge-info">{stats.recentLeavesToApprove?.length ?? 0} Pending</span>
              </div>

              {stats.recentLeavesToApprove?.length === 0 ? (
                <EmptyState
                  icon="🎉"
                  title="All Caught Up!"
                  message="No pending leave requests for review."
                />
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Type & Dates</th>
                        <th>Reason</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentLeavesToApprove.map((leave) => (
                        <tr key={leave._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600 }}>{leave.createdBy?.name}</span>
                              <span style={{ fontSize: 11, color: 'var(--text-2)' }}>ID: {leave.createdBy?.employeeId}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 500, fontSize: 12 }}>{leave.leaveType}</span>
                              <span style={{ fontSize: 11, color: 'var(--text-2)' }}>
                                {format(new Date(leave.startDate), 'MMM d')} - {format(new Date(leave.endDate), 'MMM d')}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: 12, display: 'inline-block', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                              {leave.reason}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {actionLoading === leave._id ? (
                              <span className="spinner spinner-primary" />
                            ) : (
                              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                <button
                                  className="btn btn-success"
                                  style={{ padding: '4px 8px', fontSize: 11, height: 'auto', minHeight: 'unset' }}
                                  onClick={() => handleLeaveAction(leave._id, 'Approved')}
                                >
                                  Approve
                                </button>
                                <button
                                  className="btn btn-danger"
                                  style={{ padding: '4px 8px', fontSize: 11, height: 'auto', minHeight: 'unset' }}
                                  onClick={() => handleLeaveAction(leave._id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Check-ins */}
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-2)' }}>🕐 Today's Check-ins</h3>
              
              {stats.recentCheckIns?.length === 0 ? (
                <EmptyState
                  icon="📭"
                  title="No Activity Yet"
                  message="No employees have checked in today."
                />
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentCheckIns.map((record) => (
                        <tr key={record._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600 }}>{record.employeeId?.name}</span>
                              <span style={{ fontSize: 11, color: 'var(--text-2)' }}>{record.employeeId?.designation}</span>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: 12, fontWeight: 500 }}>
                              {record.checkIn ? format(new Date(record.checkIn), 'HH:mm:ss') : '—'}
                            </span>
                          </td>
                          <td>
                            <span style={{ fontSize: 12, fontWeight: 500 }}>
                              {record.checkOut ? format(new Date(record.checkOut), 'HH:mm:ss') : '—'}
                            </span>
                          </td>
                          <td>
                            <StatusBadge status={record.status} />
                          </td>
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
