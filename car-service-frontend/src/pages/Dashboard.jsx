import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobCards, getCustomers, getVehicles, getPendingJobs, getCompletedJobs } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user, can, canSeeNav } = useAuth();
  const [stats, setStats] = useState({ total: 0, inProgress: 0, waitingParts: 0, completed: 0, customers: 0, vehicles: 0, delivered: 0 });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const promises = [getJobCards(), getCustomers(), getVehicles()];
        if (can('canViewReports')) promises.push(getPendingJobs(), getCompletedJobs());
        const results = await Promise.all(promises);
        const [jobs, customers, vehicles] = results;
        const all = jobs.data;
        setStats({
          total: all.length,
          inProgress: all.filter(j => j.status === 'IN_PROGRESS').length,
          waitingParts: all.filter(j => j.status === 'WAITING_FOR_PARTS').length,
          completed: all.filter(j => j.status === 'COMPLETED').length,
          customers: customers.data.length,
          vehicles: vehicles.data.length,
          delivered: all.filter(j => j.status === 'DELIVERED').length,
        });
        setRecentJobs([...all].reverse().slice(0, 8));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const statusCls = (s) => ({ CREATED:'status-CREATED', IN_PROGRESS:'status-IN_PROGRESS', WAITING_FOR_PARTS:'status-WAITING_FOR_PARTS', COMPLETED:'status-COMPLETED', DELIVERED:'status-DELIVERED' }[s] || '');
  const typeLabel = (t) => ({ GENERAL_SERVICE:'General', PAID_SERVICE:'Paid', REPAIRS:'Repairs' }[t] || t);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const roleLabel = { ADMIN:'Administrator', SERVICE_ADVISOR:'Service Advisor', MECHANIC:'Mechanic', CASHIER:'Cashier' }[user?.role] || user?.role;

  return (
    <div className="page animate">
      <div className="pg-head">
        <div>
          <div className="pg-title">{greeting}</div>
          <div className="pg-sub">
            {now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
            {' · '}<span style={{ color:'var(--accent)', fontWeight:600 }}>{roleLabel}</span>
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {can('canCreateJobCards') && (
            <Link to="/jobcards" className="btn btn-primary btn-sm">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Job Card
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="g4" style={{ marginBottom:20 }}>
          {[...Array(4)].map((_, i) => <div key={i} style={{ height:90, background:'var(--gray-100)', borderRadius:'var(--radius-lg)' }} />)}
        </div>
      ) : (
        <>
          {/* Stats — always shown */}
          <div className="g4" style={{ marginBottom:16 }}>
            <div className="stat-card">
              <div className="stat-label">Total Job Cards</div>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-delta">All time</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">In Progress</div>
              <div className="stat-value" style={{ color:'var(--blue-500)' }}>{stats.inProgress}</div>
              <div className="stat-delta">Active now</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Awaiting Parts</div>
              <div className="stat-value" style={{ color:'var(--yellow-600)' }}>{stats.waitingParts}</div>
              <div className="stat-delta warn">{stats.waitingParts > 0 ? 'Needs attention' : 'All clear'}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Completed</div>
              <div className="stat-value" style={{ color:'var(--green-500)' }}>{stats.completed}</div>
              <div className="stat-delta up">This period</div>
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:16, marginBottom:16 }}>
            {/* Recent Jobs */}
            <div className="table-wrap">
              <div className="card-header">
                <div className="card-title">Recent Job Cards</div>
                <Link to="/jobcards" className="btn btn-ghost btn-xs">View all →</Link>
              </div>
              {recentJobs.length === 0 ? (
                <div className="empty"><p className="empty-text">No job cards yet.</p></div>
              ) : (
                <table>
                  <thead><tr><th>Job Card No.</th><th>Customer</th><th>Vehicle</th><th>Type</th><th>Status</th></tr></thead>
                  <tbody>
                    {recentJobs.map(j => (
                      <tr key={j.id}>
                        <td><Link to={`/jobcards/${j.id}`} className="mono" style={{ fontWeight:600 }}>{j.jobCardNumber}</Link></td>
                        <td style={{ fontWeight:500 }}>{j.customerName}</td>
                        <td><span className="mono" style={{ color:'var(--text-secondary)' }}>{j.vehicleNumber}</span></td>
                        <td><span className="chip">{typeLabel(j.serviceType)}</span></td>
                        <td><span className={`status ${statusCls(j.status)}`}>{j.status?.replace(/_/g,' ')}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Right panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {/* Status breakdown */}
              <div className="card">
                <div className="card-header"><div className="card-title">Status Breakdown</div></div>
                <div style={{ padding:'12px 16px', display:'flex', flexDirection:'column', gap:9 }}>
                  {[
                    { label:'Created', val:stats.total - stats.inProgress - stats.waitingParts - stats.completed - stats.delivered, cls:'status-CREATED' },
                    { label:'In Progress', val:stats.inProgress, cls:'status-IN_PROGRESS' },
                    { label:'Waiting Parts', val:stats.waitingParts, cls:'status-WAITING_FOR_PARTS' },
                    { label:'Completed', val:stats.completed, cls:'status-COMPLETED' },
                    { label:'Delivered', val:stats.delivered, cls:'status-DELIVERED' },
                  ].map(row => (
                    <div key={row.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <span className={`status ${row.cls}`}>{row.label}</span>
                      <span className="mono" style={{ fontSize:13, fontWeight:700 }}>{Math.max(0, row.val)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions — role based */}
              <div className="card">
                <div className="card-header"><div className="card-title">Quick Actions</div></div>
                <div style={{ padding:'8px 10px', display:'flex', flexDirection:'column', gap:2 }}>
                  {can('canEditCustomers') && <Link to="/customers" className="btn btn-ghost btn-sm" style={{ justifyContent:'flex-start' }}>+ Add Customer</Link>}
                  {can('canEditVehicles') && <Link to="/vehicles" className="btn btn-ghost btn-sm" style={{ justifyContent:'flex-start' }}>+ Add Vehicle</Link>}
                  {can('canCreateJobCards') && <Link to="/jobcards" className="btn btn-ghost btn-sm" style={{ justifyContent:'flex-start' }}>+ New Job Card</Link>}
                  {canSeeNav('reports') && <Link to="/reports" className="btn btn-ghost btn-sm" style={{ justifyContent:'flex-start' }}>↗ Open Reports</Link>}
                  {/* Mechanic-specific */}
                  {user?.role === 'MECHANIC' && (
                    <Link to="/jobcards" className="btn btn-ghost btn-sm" style={{ justifyContent:'flex-start' }}>→ View My Jobs</Link>
                  )}
                </div>
              </div>

              {/* Access info for restricted roles */}
              {(user?.role === 'MECHANIC' || user?.role === 'CASHIER') && (
                <div style={{ background:'var(--blue-50)', border:'1px solid var(--blue-100)', borderRadius:'var(--radius)', padding:'10px 12px' }}>
                  <div style={{ fontSize:11, fontWeight:700, color:'var(--blue-600)', marginBottom:4 }}>YOUR ACCESS LEVEL</div>
                  <div style={{ fontSize:12, color:'var(--blue-600)', lineHeight:1.6 }}>
                    {user?.role === 'MECHANIC' && 'You can view job cards, update job status and task progress. Contact a Service Advisor to create new jobs.'}
                    {user?.role === 'CASHIER' && 'You can view all records and generate billing reports. Contact a Service Advisor to make changes.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
