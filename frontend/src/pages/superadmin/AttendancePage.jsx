import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import {
  TableSkeleton, EmptyState, Pagination, StatusBadge,
  SearchBar, Avatar
} from '../../components/shared/index.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const DEPARTMENTS = [
  'General', 'Sales', 'HR', 'Finance', 'Marketing', 'IT',
  'Operations', 'Customer Support', 'Administration', 'Procurement', 'Quality Assurance'
];

export default function AttendancePage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [date, setDate] = useState(''); // YYYY-MM-DD
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/attendance/admin/all', {
        params: {
          page,
          limit: 10,
          search,
          status,
          date,
          department: deptFilter,
        }
      });
      setRecords(data.records || []);
      setTotalPages(data.pages || 1);
      setTotalRecords(data.total || 0);
    } catch (error) {
      toast.error('Failed to load system-wide attendance');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, date, deptFilter]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  // Reset pagination on filter changes
  useEffect(() => {
    setPage(1);
  }, [search, status, date, deptFilter]);

  // Premium feature: Export to CSV
  const handleExportCSV = () => {
    if (records.length === 0) {
      toast.error('No attendance records available to export.');
      return;
    }

    try {
      const headers = ['Date', 'Employee ID', 'Employee Name', 'Department', 'Designation', 'Check-In', 'Check-Out', 'Work Hours', 'Status'];
      const rows = records.map(rec => {
        const checkInTime = rec.checkIn ? format(new Date(rec.checkIn), 'HH:mm:ss') : '—';
        const checkOutTime = rec.checkOut ? format(new Date(rec.checkOut), 'HH:mm:ss') : '—';
        
        let workHours = '—';
        if (rec.checkIn && rec.checkOut) {
          const hours = (new Date(rec.checkOut) - new Date(rec.checkIn)) / (1000 * 60 * 60);
          workHours = hours.toFixed(2);
        }

        return [
          rec.date,
          rec.employeeId?.employeeId || '—',
          rec.employeeId?.name || '—',
          rec.employeeId?.department || '—',
          rec.employeeId?.designation || '—',
          checkInTime,
          checkOutTime,
          workHours,
          rec.status
        ];
      });

      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(','), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Global_Attendance_Report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Enterprise CSV report downloaded successfully!');
    } catch {
      toast.error('Failed to generate CSV export.');
    }
  };

  const getWorkHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return '—';
    const hours = (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60);
    return `${hours.toFixed(2)} hrs`;
  };

  return (
    <Layout title="Global Attendance Monitor">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Filters Panel */}
        <div className="card fade-in-up" style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div style={{ flex: '1 1 250px' }}>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search employee by name..."
            />
          </div>
          
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Date filter */}
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-2)',
                color: 'black',
                fontSize: 14,
                outline: 'none',
              }}
            />

            {/* Department Filter */}
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-2)',
                color: 'black',
                fontSize: 14,
                outline: 'none',
              }}
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.filter(d => d !== 'General').map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-2)',
                color: 'black',
                fontSize: 14,
                outline: 'none',
              }}
            >
              <option value="">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="Absent">Absent</option>
            </select>

            <button
              className="btn btn-primary"
              onClick={handleExportCSV}
              style={{
                padding: '8px 16px',
                fontSize: 13,
                height: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              📥 Export CSV
            </button>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="card fade-in-up" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Employee</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Work Hours</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableSkeleton rows={8} cols={6} />
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <EmptyState
                        icon="🕐"
                        title="No Attendance Logs"
                        message={search || status || date || deptFilter ? "No records match your selected search criteria." : "No attendance logs found in the system."}
                      />
                    </td>
                  </tr>
                ) : (
                  records.map((rec) => (
                    <tr key={rec._id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-2)' }}>
                        {rec.date}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <Avatar name={rec.employeeId?.name || 'Deleted'} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600 }}>{rec.employeeId?.name || 'Deleted User'}</span>
                            <span style={{ fontSize: 11, color: 'var(--text-2)' }}>{rec.employeeId?.department} | {rec.employeeId?.designation} ({rec.employeeId?.employeeId})</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>
                        {rec.checkIn ? format(new Date(rec.checkIn), 'hh:mm a') : '—'}
                      </td>
                      <td style={{ fontWeight: 500 }}>
                        {rec.checkOut ? format(new Date(rec.checkOut), 'hh:mm a') : '—'}
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {getWorkHours(rec.checkIn, rec.checkOut)}
                      </td>
                      <td>
                        <StatusBadge status={rec.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ padding: 16, borderTop: '1px solid var(--border)' }}>
            <Pagination
              page={page}
              pages={totalPages}
              onPageChange={setPage}
            />
          </div>
        </div>

      </div>
    </Layout>
  );
}
