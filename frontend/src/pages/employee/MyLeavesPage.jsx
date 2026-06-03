import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import { StatusBadge, LeaveTypeBadge, Pagination, TableSkeleton, EmptyState, ConfirmModal } from '../../components/shared/index.jsx';
import api from '../../services/api.js';

const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave'];

function LeaveModal({ open, onClose, onSuccess, editData }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      reset({
        leaveType: editData.leaveType,
        startDate: format(new Date(editData.startDate), 'yyyy-MM-dd'),
        endDate: format(new Date(editData.endDate), 'yyyy-MM-dd'),
        reason: editData.reason,
      });
    } else {
      reset({ leaveType: '', startDate: '', endDate: '', reason: '' });
    }
  }, [editData, open, reset]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (editData) {
        await api.put(`/leaves/${editData._id}`, data);
        toast.success('Leave request updated!');
      } else {
        await api.post('/leaves', data);
        toast.success('Leave applied successfully!');
      }
      onSuccess();
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to submit leave');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{color: 'var(--text-1)'}} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title" style={{color:'black'}}>{editData ? '✏️ Edit Leave' : '📋 Apply for Leave'}</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Leave Type <span>*</span></label>
              <select className={`form-select ${errors.leaveType ? 'error' : ''}`}
                {...register('leaveType', { required: 'Please select leave type' })}>
                <option value="">Select leave type</option>
                {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.leaveType && <span className="form-error">⚠ {errors.leaveType.message}</span>}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Start Date <span>*</span></label>
                <input type="date" className={`form-input ${errors.startDate ? 'error' : ''}`}
                  {...register('startDate', { required: 'Start date required' })} />
                {errors.startDate && <span className="form-error">⚠ {errors.startDate.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">End Date <span>*</span></label>
                <input type="date" className={`form-input ${errors.endDate ? 'error' : ''}`}
                  {...register('endDate', { required: 'End date required' })} />
                {errors.endDate && <span className="form-error">⚠ {errors.endDate.message}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Reason <span>*</span></label>
              <textarea className={`form-input ${errors.reason ? 'error' : ''}`}
                rows={3} placeholder="Briefly describe the reason for your leave..."
                style={{ resize: 'vertical' }}
                {...register('reason', { required: 'Reason is required', minLength: { value: 10, message: 'Min 10 characters' } })} />
              {errors.reason && <span className="form-error">⚠ {errors.reason.message}</span>}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" /> Submitting...</> : editData ? '💾 Update' : '📤 Apply'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MyLeavesPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/leaves/my-leaves?page=${page}&limit=10`);
      setRecords(data.records);
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/leaves/${deleteId}`);
      toast.success('Leave request cancelled');
      setDeleteId(null);
      fetchLeaves();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to cancel');
    } finally {
      setDeleteLoading(false);
    }
  };

  const daysDiff = (start, end) => {
    const d = Math.ceil((new Date(end) - new Date(start)) / 86400000) + 1;
    return `${d} day${d !== 1 ? 's' : ''}`;
  };

  return (
    <Layout title="My Leaves">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">📋 Leave Requests</h1>
            <p className="page-sub" style={{color: 'var(--text-1)'}}>{total} total requests</p>
          </div>
          <div className="page-actions">
            <button className="btn btn-primary" onClick={() => { setEditData(null); setModalOpen(true); }}>
              ＋ Apply Leave
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Leave Type</th><th>From</th><th>To</th><th>Duration</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {loading ? <TableSkeleton rows={6} cols={8} /> : records.length === 0 ? (
                  <tr><td colSpan={8}><EmptyState icon="📋" title="No leave requests" message="Click 'Apply Leave' to submit your first request." action={<button className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>＋ Apply Leave</button>} /></td></tr>
                ) : records.map((r, i) => (
                  <tr key={r._id}>
                    <td style={{ color: 'var(--text-3)', fontSize: 12 }}>{(page - 1) * 10 + i + 1}</td>
                    <td><LeaveTypeBadge type={r.leaveType} /></td>
                    <td>{format(new Date(r.startDate), 'MMM d, yyyy')}</td>
                    <td>{format(new Date(r.endDate), 'MMM d, yyyy')}</td>
                    <td><span className="tag">{daysDiff(r.startDate, r.endDate)}</span></td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-2)', fontSize: 12 }}>{r.reason}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      {r.status === 'Pending' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => { setEditData(r); setModalOpen(true); }}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(r._id)}>🗑</button>
                        </div>
                      )}
                      {r.adminRemarks && (
                        <span title={r.adminRemarks} style={{ fontSize: 11, color: 'var(--text-3)', cursor: 'help' }}>💬 Remarks</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>

      <LeaveModal open={modalOpen} onClose={() => { setModalOpen(false); setEditData(null); }} onSuccess={fetchLeaves} editData={editData} />
      <ConfirmModal open={!!deleteId} title="Cancel Leave Request" message="Are you sure you want to cancel this leave request? This action cannot be undone." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleteLoading} />
    </Layout>
  );
}
