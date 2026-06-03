import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout.jsx';
import {
  TableSkeleton, EmptyState, Pagination, StatusBadge,
  SearchBar, Avatar
} from '../../components/shared/index.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function EmployeesPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/employees', {
        params: {
          page,
          limit: 10,
          search,
          status,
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
  }, [page, search, status]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // Reset page when search or status changes
  useEffect(() => {
    setPage(1);
  }, [search, status]);

  return (
    <Layout title={`${user?.role === 'admin' ? `${user?.department} ` : ''}Department Employees`}>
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
              placeholder="Search by name, email, or employee ID..."
            />
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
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
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <span style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
              {totalRecords} Employee{totalRecords !== 1 ? 's' : ''} Found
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
                  <th>Employee ID</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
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
                        title="No Employees Found"
                        message={search || status ? "No results match your search filters." : "No employee records exist for this department."}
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
                        <span style={{ fontWeight: 500, color: 'var(--text-2)' }}>{emp.designation || 'Associate'}</span>
                      </td>
                      <td>
                        <span className="tag" style={{ background: 'var(--bg-3)', color: 'var(--text-2)' }}>
                          {emp.department || 'General'}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={emp.status} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelectedEmployee(emp)}
                          style={{
                            padding: '6px 12px',
                            fontSize: 12,
                            borderRadius: 6,
                          }}
                        >
                          👁️ View Details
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

        {/* Read-Only Detail Modal */}
        {selectedEmployee && (
          <div className="modal-overlay" onClick={() => setSelectedEmployee(null)}>
            <div className="modal fade-in-up" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                <h2 className="modal-title" style={{color:'black'}}>Employee Profile Card</h2>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setSelectedEmployee(null)}>✕</button>
              </div>
              
              <div style={{ padding: '24px 0 16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <Avatar name={selectedEmployee.name} size="xl" style={{ border: '4px solid var(--bg-3)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} />
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-2)' }}>{selectedEmployee.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 2 }}>{selectedEmployee.designation}</p>
                </div>
                <StatusBadge status={selectedEmployee.status} />
              </div>

              <div style={{
                background: 'var(--bg-3)',
                borderRadius: 12,
                padding: 16,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                marginBottom: 20
              }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Employee ID</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-2)', marginTop: 4, fontFamily: 'monospace' }}>{selectedEmployee.employeeId}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Department</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginTop: 4 }}>{selectedEmployee.department}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Email Address</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginTop: 4 }}>{selectedEmployee.email}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Mobile Number</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginTop: 4 }}>{selectedEmployee.phone || 'Not Provided'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Account Role</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginTop: 4, textTransform: 'capitalize' }}>{selectedEmployee.role}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Office Address</div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginTop: 4, lineHeight: '1.4' }}>{selectedEmployee.address || 'Not Provided'}</div>
                </div>
              </div>

              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSelectedEmployee(null)}>
                  Close Card
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
