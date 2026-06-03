import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import {
  TableSkeleton, EmptyState, Pagination, StatusBadge,
  SearchBar, Avatar, ConfirmModal
} from '../../components/shared/index.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const DEPARTMENTS = [
  'General', 'Sales', 'HR', 'Finance', 'Marketing', 'IT',
  'Operations', 'Customer Support', 'Administration', 'Procurement', 'Quality Assurance'
];

const ROLES = [
  { value: 'employee', label: 'Employee' },
  { value: 'admin', label: 'Department Admin' },
  { value: 'superadmin', label: 'Super Administrator' }
];

export default function EmployeesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Form modal states
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEmpId, setCurrentEmpId] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('General');
  const [designation, setDesignation] = useState('Associate');
  const [role, setRole] = useState('employee');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Delete modal states
  const [deleteId, setDeleteId] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/employees', {
        params: {
          page,
          limit: 10,
          search,
          status,
          department: deptFilter,
        }
      });
      setEmployees(data.employees || []);
      setTotalPages(data.pages || 1);
      setTotalRecords(data.total || 0);
    } catch (error) {
      toast.error('Failed to load employee records');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, deptFilter]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    setPage(1);
  }, [search, status, deptFilter]);

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setCurrentEmpId(null);
    setName('');
    setEmail('');
    setEmployeeId('');
    setPassword('');
    setDepartment('General');
    setDesignation('Associate');
    setRole('employee');
    setPhone('');
    setAddress('');
    setOpenModal(true);
  };

  const handleOpenEditModal = (emp) => {
    setIsEditMode(true);
    setCurrentEmpId(emp._id);
    setName(emp.name || '');
    setEmail(emp.email || '');
    setEmployeeId(emp.employeeId || '');
    setPassword(''); // leave blank for no change
    setDepartment(emp.department || 'General');
    setDesignation(emp.designation || 'Associate');
    setRole(emp.role || 'employee');
    setPhone(emp.phone || '');
    setAddress(emp.address || '');
    setOpenModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !employeeId.trim()) {
      toast.error('Name, email, and Employee ID are required.');
      return;
    }
    if (!isEditMode && !password.trim()) {
      toast.error('Password is required for new accounts.');
      return;
    }

    setSubmitLoading(true);
    const payload = {
      name,
      email,
      employeeId,
      department,
      designation,
      role,
      phone,
      address,
    };
    if (password.trim() !== '') {
      payload.password = password;
    }

    try {
      if (isEditMode) {
        await api.put(`/employees/${currentEmpId}`, payload);
        toast.success('Employee credentials updated!');
      } else {
        await api.post('/employees', payload);
        toast.success('Employee account created successfully!');
      }
      setOpenModal(false);
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save employee records.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleToggleStatus = async (emp) => {
    if (emp._id === user._id) {
      toast.error('Cannot deactivate your own active session.');
      return;
    }
    try {
      const { data } = await api.patch(`/employees/${emp._id}/toggle-status`);
      toast.success(`Account ${data.status.toLowerCase()} successfully!`);
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle account status.');
    }
  };

  const triggerDeletePrompt = (emp) => {
    if (emp._id === user._id) {
      toast.error('Cannot delete the currently active superadmin account.');
      return;
    }
    setDeleteId(emp._id);
    setDeleteConfirmOpen(true);
  };

  const executeDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/employees/${deleteId}`);
      toast.success('Employee account and records deleted successfully.');
      setDeleteConfirmOpen(false);
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete employee account.');
    } finally {
      setDeleteLoading(false);
      setDeleteId(null);
    }
  };

  return (
    <Layout title="System Administration — Employees">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Actions bar */}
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
              placeholder="Search by name, email, or employee ID..."
            />
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Dept filter */}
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
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              className="btn btn-primary"
              onClick={handleOpenCreateModal}
              style={{
                padding: '8px 16px',
                fontSize: 13,
                height: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              ➕ Add Employee
            </button>
          </div>
        </div>

        {/* Employees Table List */}
        <div className="card fade-in-up" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Department & Designation</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableSkeleton rows={8} cols={6} />
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <EmptyState
                        icon="👥"
                        title="No Employees Registered"
                        message={search || status || deptFilter ? "No employees match your active filters." : "Create employee accounts using the 'Add Employee' button."}
                      />
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <Avatar name={emp.name} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>{emp.name}</span>
                            <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{emp.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-2)' }}>
                          {emp.employeeId}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 500 }}>{emp.designation || 'Associate'}</span>
                          <span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>{emp.department || 'General'}</span>
                        </div>
                      </td>
                      <td>
                        <span className="tag" style={{
                          textTransform: 'capitalize',
                          background: emp.role === 'superadmin' ? 'rgba(236,72,153,0.1)' : emp.role === 'admin' ? 'rgba(99,102,241,0.1)' : 'var(--bg-3)',
                          color: emp.role === 'superadmin' ? '#ec4899' : emp.role === 'admin' ? '#6366f1' : 'var(--text-2)',
                          fontWeight: 700
                        }}>
                          {emp.role}
                        </span>
                      </td>
                      <td>
                        <div style={{ cursor: 'pointer' }} onClick={() => handleToggleStatus(emp)} title="Click to toggle status">
                          <StatusBadge status={emp.status} />
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleOpenEditModal(emp)}
                            style={{ padding: '6px 10px', fontSize: 12 }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => triggerDeletePrompt(emp)}
                            style={{ padding: '6px 10px', fontSize: 12, color: '#ef4444' }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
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

        {/* Create / Edit Form Modal */}
        {openModal && (
          <div className="modal-overlay" onClick={() => setOpenModal(false)}>
            <div className="modal fade-in-up" style={{ maxWidth: 550 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                <h2 className="modal-title" style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-2)' }}>
                  {isEditMode ? 'Modify Employee Profile' : 'Register New Employee'}
                </h2>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setOpenModal(false)}>✕</button>
              </div>

              <form onSubmit={handleFormSubmit} style={{ marginTop: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  
                  {/* Name */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Full Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none' }}
                    />
                  </div>

                  {/* Email */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none' }}
                    />
                  </div>

                  {/* Employee ID */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Employee ID *</label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={e => setEmployeeId(e.target.value)}
                      required
                      placeholder="e.g. EMP-101"
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none', fontFamily: 'monospace' }}
                    />
                  </div>

                  {/* Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>
                      Password {isEditMode && '(Leave blank to keep unchanged)'} *
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required={!isEditMode}
                      placeholder={isEditMode ? '••••••••' : 'Enter login password'}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none' }}
                    />
                  </div>

                  {/* Department */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Department</label>
                    <select
                      value={department}
                      onChange={e => setDepartment(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none' }}
                    >
                      {DEPARTMENTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* Designation */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Designation</label>
                    <input
                      type="text"
                      value={designation}
                      onChange={e => setDesignation(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none' }}
                    />
                  </div>

                  {/* Account Role */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Security Role</label>
                    <select
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none' }}
                    >
                      {ROLES.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Phone */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Phone Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-1)', outline: 'none' }}
                    />
                  </div>

                  {/* Address */}
                  <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Office Address</label>
                    <textarea
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      rows={2}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-2)', color: 'var(--text-2)', outline: 'none', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>
                </div>

                <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', marginTop: 20, paddingTop: 12 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpenModal(false)} disabled={submitLoading}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                    {submitLoading ? <><span className="spinner" /> Saving...</> : 'Save Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          open={deleteConfirmOpen}
          title="Delete Employee Account"
          message="Are you absolutely sure you want to delete this employee? This will permanently delete their attendance records, leave history, and database credentials. This action is irreversible."
          loading={deleteLoading}
          onConfirm={executeDelete}
          onCancel={() => setDeleteConfirmOpen(false)}
        />

      </div>
    </Layout>
  );
}
