import { useState } from 'react';
import toast from 'react-hot-toast';
import { getPendingJobs, getCompletedJobs, getJobsByDate, getJobsByDateRange, getJobsByMechanic } from '../../api/api.js';

const STATUS_CLS = { CREATED:'status-CREATED', IN_PROGRESS:'status-IN_PROGRESS', WAITING_FOR_PARTS:'status-WAITING_FOR_PARTS', COMPLETED:'status-COMPLETED', DELIVERED:'status-DELIVERED' };
const TYPE_LABEL = { GENERAL_SERVICE:'General', PAID_SERVICE:'Paid', REPAIRS:'Repairs' };
const TABS = ['Pending', 'Completed', 'Daily', 'Monthly', 'By Mechanic'];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('Pending');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({ date: '', start: '', end: '', mechanic: '' });

  const generate = async () => {
    setLoading(true);
    try {
      let res;
      if (activeTab === 'Pending') res = await getPendingJobs();
      else if (activeTab === 'Completed') res = await getCompletedJobs();
      else if (activeTab === 'Daily') res = await getJobsByDate(params.date);
      else if (activeTab === 'Monthly') res = await getJobsByDateRange(params.start, params.end);
      else res = await getJobsByMechanic(params.mechanic);
      setResults(res.data);
      toast.success('Report generated');
    } catch { toast.error('Failed to generate report'); }
    finally { setLoading(false); }
  };

  const totalCost = results ? results.reduce((s, j) => s + (j.estimatedCost||0), 0) : 0;

  return (
    <div className="page animate">
      <div className="pg-head">
        <div>
          <div className="pg-title">Reports</div>
          <div className="pg-sub">Generate service analytics and job summaries</div>
        </div>
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={`tab-item${activeTab===t?' active':''}`} onClick={() => { setActiveTab(t); setResults(null); }}>
            {t}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:10, alignItems:'flex-end', marginBottom:20, flexWrap:'wrap' }}>
        {activeTab === 'Daily' && (
          <div className="field"><label className="field-label">Date</label><input className="input" type="date" style={{ width:180 }} value={params.date} onChange={e => setParams(p=>({...p,date:e.target.value}))} /></div>
        )}
        {activeTab === 'Monthly' && (
          <>
            <div className="field"><label className="field-label">From</label><input className="input" type="date" style={{ width:160 }} value={params.start} onChange={e => setParams(p=>({...p,start:e.target.value}))} /></div>
            <div className="field"><label className="field-label">To</label><input className="input" type="date" style={{ width:160 }} value={params.end} onChange={e => setParams(p=>({...p,end:e.target.value}))} /></div>
          </>
        )}
        {activeTab === 'By Mechanic' && (
          <div className="field"><label className="field-label">Mechanic Name</label><input className="input" style={{ width:220 }} placeholder="Enter name…" value={params.mechanic} onChange={e => setParams(p=>({...p,mechanic:e.target.value}))} /></div>
        )}
        <button className="btn btn-primary btn-sm" onClick={generate} disabled={loading}>
          {loading ? <><span className="spinner" /> Generating…</> : `Generate ${activeTab} Report`}
        </button>
      </div>

      {results && (
        <>
          <div className="g3" style={{ marginBottom:16 }}>
            <div className="stat-card"><div className="stat-label">Total Jobs</div><div className="stat-value">{results.length}</div></div>
            <div className="stat-card"><div className="stat-label">Est. Revenue</div><div className="stat-value" style={{ color:'var(--green-500)' }}>₹{totalCost.toLocaleString()}</div></div>
            <div className="stat-card"><div className="stat-label">Avg. Job Value</div><div className="stat-value" style={{ color:'var(--blue-500)' }}>₹{results.length ? Math.round(totalCost/results.length).toLocaleString() : 0}</div></div>
          </div>
          {results.length === 0 ? (
            <div className="table-wrap"><div className="empty"><p className="empty-text">No data for this period.</p></div></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Job Card No.</th><th>Customer</th><th>Vehicle</th><th>Type</th><th>Mechanic</th><th>Status</th><th>Date</th><th>Est. Cost</th></tr></thead>
                <tbody>
                  {results.map(j => (
                    <tr key={j.id}>
                      <td className="mono" style={{ color:'var(--accent)', fontWeight:600 }}>{j.jobCardNumber}</td>
                      <td style={{ fontWeight:500 }}>{j.customerName}</td>
                      <td><span className="mono" style={{ color:'var(--text-secondary)' }}>{j.vehicleNumber}</span></td>
                      <td><span className="chip">{TYPE_LABEL[j.serviceType]||j.serviceType}</span></td>
                      <td style={{ color:'var(--text-secondary)' }}>{j.assignedMechanic||'—'}</td>
                      <td><span className={`status ${STATUS_CLS[j.status]}`}>{j.status?.replace(/_/g,' ')}</span></td>
                      <td><span className="mono" style={{ color:'var(--text-tertiary)', fontSize:12 }}>{j.createdAt?.slice(0,10)||'—'}</span></td>
                      <td className="mono">{j.estimatedCost ? `₹${j.estimatedCost.toLocaleString()}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
