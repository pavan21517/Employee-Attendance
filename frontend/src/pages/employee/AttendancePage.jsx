import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import { StatusBadge, Pagination, TableSkeleton, EmptyState } from '../../components/shared/index.jsx';
import api from '../../services/api.js';

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/attendance/my-history?page=${page}&limit=12`);
      setRecords(data.records);
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load attendance history');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const formatTime = (t) => t ? format(new Date(t), 'hh:mm a') : '—';
  const calcHours = (ci, co) => {
    if (!ci || !co) return '—';
    const h = ((new Date(co) - new Date(ci)) / 3600000).toFixed(1);
    return `${h}h`;
  };

  return (
    <Layout title="My Attendance">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        <div className="page-header">
          <div>
            <h1 className="page-title">📅 Attendance History</h1>
            <p className="page-sub" style={{color: 'var(--text-1)'}}>Total {total} records found</p>
          </div>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours Worked</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <TableSkeleton rows={8} cols={7} /> : records.length === 0 ? (
                  <tr><td colSpan={7}><EmptyState icon="📅" title="No attendance records" message="Your attendance history will appear here once you start checking in." /></td></tr>
                ) : records.map((r, i) => (
                  <tr key={r._id}>
                    <td style={{ color: 'var(--text-3)', fontSize: 12 }}>{(page - 1) * 12 + i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{r.date}</td>
                    <td style={{ color: 'var(--text-2)' }}>{r.date ? format(new Date(r.date), 'EEE') : '—'}</td>
                    <td>{formatTime(r.checkIn)}</td>
                    <td>{formatTime(r.checkOut)}</td>
                    <td>
                      <span className="tag">{calcHours(r.checkIn, r.checkOut)}</span>
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>
    </Layout>
  );
}
