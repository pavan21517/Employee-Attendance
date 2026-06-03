import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import {
  TableSkeleton, EmptyState, Pagination, StatusBadge,
  SearchBar, Avatar, LeaveTypeBadge
} from '../../components/shared/index.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const DEPARTMENTS = [
  'General', 'Sales', 'HR', 'Finance', 'Marketing', 'IT',
  'Operations', 'Customer Support', 'Administration', 'Procurement', 'Quality Assurance'
];

export default function LeavesPage() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Review modal states
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leaves/admin/all', {
        params: {
          page,
          limit: 10,
          search,
          status,
          department: deptFilter,
        }
      });
      setLeaves(data.records || []);
      setTotalPages(data.pages || 1);
      setTotalRecords(data.total || 0);
    } catch (error) {
      toast.error('Failed to load leaves requests');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, deptFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, status, deptFilter]);

  const handleProcessLeave = async (leaveId, actionStatus) => {
    setActionLoading(true);
    try {
      await api.patch(`/leaves/admin/${leaveId}/action`, {
        status: actionStatus,
        adminRemarks: remarks.trim() || `Processed by Super Admin ${user?.name}`
      });
      toast.success(`Leave request ${actionStatus.toLowerCase()} successfully!`);
      setSelectedLeave(null);
      setRemarks('');
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update leave request');
    } finally {
      setActionLoading(false);
    }
  };

  const getDurationDays = (start, end) => {
    const diffTime = Math.abs(new Date(end) - new Date(start));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return `${diffDays} Day${diffDays !== 1 ? 's' : ''}`;
  };

  return (
    <Layout title="System Leave Administration">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Filters Header */}
        <div className="card fade-in-up" style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div style={{ flex: '1 1 300px' }}>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search employee by name..."
            />
          </div>
          
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Department Filter */}
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-2)',
                color: 'var(--text-2)',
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
                color: 'var(--text-2)',
                fontSize: 14,
                outline: 'none',
              }}
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <span style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
              {totalRecords} Leave Request{totalRecords !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Main List Table */}
        <div className="card fade-in-up" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableSkeleton rows={8} cols={6} />
                ) : leaves.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <EmptyState
                        icon="🌴"
                        title="No Leave Applications"
                        message={search || status || deptFilter ? "No leave requests match your search criteria." : "No leave applications have been submitted globally."}
                      />
                    </td>
                  </tr>
                ) : (
                  leaves.map((leave) => (
                    <tr key={leave._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <Avatar name={leave.createdBy?.name || 'Deleted'} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>{leave.createdBy?.name || 'Deleted User'}</span>
                            <span style={{ fontSize: 11, color: 'var(--text-2)' }}>{leave.createdBy?.department} | {leave.createdBy?.designation}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <LeaveTypeBadge type={leave.leaveType} />
                      </td>
                      <td>
                        <span style={{ fontWeight: 500, fontSize: 13 }}>
                          {format(new Date(leave.startDate), 'MMM d, yyyy')} - {format(new Date(leave.endDate), 'MMM d, yyyy')}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {getDurationDays(leave.startDate, leave.endDate)}
                      </td>
                      <td>
                        <StatusBadge status={leave.status} />
                      </td>
                      <td style={{ textAlign: 'right', color: 'var(--text-2)' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setSelectedLeave(leave);
                            setRemarks(leave.adminRemarks || '');
                          }}
                          style={{
                            padding: '6px 12px',
                            fontSize: 12,
                            borderRadius: 6,
                          }}
                        >
                          {leave.status === 'Pending' ? '✍️ Review Application' : '👁️ View Summary'}
                        </button>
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

        {/* Detailed Application Processing Modal */}
        {selectedLeave && (
          <div className="modal-overlay" onClick={() => setSelectedLeave(null)}>
            <div className="modal fade-in-up" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                <h2 className="modal-title" style={{color: 'var(--text-2)'}}>Global Leave Review</h2>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setSelectedLeave(null)}>✕</button>
              </div>

              {/* Requester Summary */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0',color: 'var(--text-2)' }}>
                <Avatar name={selectedLeave.createdBy?.name} size="lg" />
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>{selectedLeave.createdBy?.name}</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
                    ID: {selectedLeave.createdBy?.employeeId} | Dept: {selectedLeave.createdBy?.department}
                  </p>
                </div>
              </div>

              {/* Leave Info */}
              <div style={{
                background: 'var(--bg-3)',
                borderRadius: 12,
                padding: 16,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                marginBottom: 16
              }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 600 }}>LEAVE TYPE</div>
                  <div style={{ marginTop: 4 }}><LeaveTypeBadge type={selectedLeave.leaveType} /></div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 600 }}>TOTAL DURATION</div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: 'var(--text-2)' }}>{getDurationDays(selectedLeave.startDate, selectedLeave.endDate)}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 600 }}>DATES SEQUENCE</div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4, color: 'var(--text-2)' }}>
                    📅 {format(new Date(selectedLeave.startDate), 'MMMM d, yyyy')} — {format(new Date(selectedLeave.endDate), 'MMMM d, yyyy')}
                  </div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 600 }}>REASON FOR ABSENCE</div>
                  <div style={{
                    fontSize: 13,
                    color: 'var(--text-2)',
                    marginTop: 6,
                    lineHeight: '1.4',
                    background: 'var(--bg-1)',
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid var(--border)'
                  }}>
                    "{selectedLeave.reason}"
                  </div>
                </div>
              </div>

              {/* Review Process */}
              {selectedLeave.status === 'Pending' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>
                    Super Admin Decision Remarks
                  </label>
                  <textarea
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    placeholder="Enter final decision remarks or policy checks (e.g. Leave policy verified, HR clearance)..."
                    rows={3}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-2)',
                      color: 'var(--text-1)',
                      outline: 'none',
                      fontSize: 13,
                      resize: 'none',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>
              ) : (
                <div style={{
                  border: '1px dashed var(--border)',
                  borderRadius: 12,
                  padding: 14,
                  fontSize: 13,
                  marginBottom: 20,
                  background: 'rgba(255,255,255,0.02)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8,color: 'var(--text-2)' }}>
                    <span style={{ color: 'var(--text-2)' }}>Decision Status:</span>
                    <StatusBadge status={selectedLeave.status} />
                  </div>
                  {selectedLeave.actionBy && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8,color: 'var(--text-2)' }}>
                      <span style={{ color: 'var(--text-2)' }}>Processed By:</span>
                      <span style={{ fontWeight: 600 }}>{selectedLeave.actionBy?.name}</span>
                    </div>
                  )}
                  {selectedLeave.actionDate && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8,color: 'var(--text-2)' }}>
                      <span style={{ color: 'var(--text-2)' }}>Action Date:</span>
                      <span>{format(new Date(selectedLeave.actionDate), 'MMM d, yyyy hh:mm a')}</span>
                    </div>
                  )}
                  <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8, color: 'var(--text-2)'}}>
                    <div style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 600 }}>ADMIN REMARKS</div>
                    <p style={{ color: 'var(--text-2)', marginTop: 4, fontStyle: 'italic', color: 'var(--text-2)' }}>
                      {selectedLeave.adminRemarks || 'No remarks provided.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                {selectedLeave.status === 'Pending' ? (
                  <>
                    <button className="btn btn-ghost" onClick={() => setSelectedLeave(null)} disabled={actionLoading}>
                      Cancel
                    </button>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-danger"
                        disabled={actionLoading}
                        onClick={() => handleProcessLeave(selectedLeave._id, 'Rejected')}
                      >
                        ❌ Reject
                      </button>
                      <button
                        className="btn btn-success"
                        disabled={actionLoading}
                        onClick={() => handleProcessLeave(selectedLeave._id, 'Approved')}
                      >
                        ✅ Approve Leave
                      </button>
                    </div>
                  </>
                ) : (
                  <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSelectedLeave(null)}>
                    Dismiss Summary
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
