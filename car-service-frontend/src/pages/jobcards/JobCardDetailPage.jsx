import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal.jsx';
import { getJobCardById, updateJobCardStatus, updateJobCard, getServiceTasks, addServiceTask, updateServiceTaskStatus, deleteServiceTask } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const STATUS_OPTS = ['CREATED','IN_PROGRESS','WAITING_FOR_PARTS','COMPLETED','DELIVERED'];
const STATUS_CLS  = { CREATED:'status-CREATED', IN_PROGRESS:'status-IN_PROGRESS', WAITING_FOR_PARTS:'status-WAITING_FOR_PARTS', COMPLETED:'status-COMPLETED', DELIVERED:'status-DELIVERED' };
const TYPE_LABEL  = { GENERAL_SERVICE:'General Service', PAID_SERVICE:'Paid Service', REPAIRS:'Repairs' };
const TASK_NAMES  = ['Oil Change','Brake Inspection','Wheel Alignment','Engine Diagnosis','Tire Rotation','AC Service','Battery Check','Suspension Check','Filter Replacement','Other'];

export default function JobCardDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can, hasRole } = useAuth();
  const canEdit   = can('canEditJobCards');
  const canStatus = can('canUpdateJobStatus');
  const canTask   = can('canManageTasks');

  const [job, setJob]         = useState(null);
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [modal, setModal]     = useState(null);
  const [editForm, setEditForm] = useState({});
  const [taskForm, setTaskForm] = useState({ taskName:'Oil Change', laborCharges:'', mechanicName:'' });
  const [saving, setSaving]   = useState(false);

  const loadJob = async () => {
    try {
      const r = await getJobCardById(id);
      setJob(r.data);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else toast.error('Failed to load job card details.');
    }
  };

  const loadTasks = async () => {
    try { const r = await getServiceTasks(id); setTasks(r.data); }
    catch { setTasks([]); }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([loadJob(), loadTasks()]);
      setLoading(false);
    })();
  }, [id]);

  const updateStatus = async (status) => {
    try {
      await updateJobCardStatus(id, status);
      toast.success(`Status updated to ${status.replace(/_/g,' ')}`);
      loadJob();
    } catch { toast.error('Failed to update status.'); }
  };

  const openEdit = () => {
    setEditForm({
      assignedMechanic:     job.assignedMechanic     || '',
      estimatedDeliveryDate: job.estimatedDeliveryDate || '',
      estimatedCost:        job.estimatedCost         || '',
      finalCost:            job.finalCost             || '',
      serviceNotes:         job.serviceNotes          || '',
      completionDetails:    job.completionDetails     || '',
    });
    setModal('edit');
  };

  const saveEdit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await updateJobCard(id, editForm);
      toast.success('Job card updated successfully.');
      setModal(null); loadJob();
    } catch { toast.error('Failed to update job card.'); }
    finally { setSaving(false); }
  };

  const saveTask = async (e) => {
    e.preventDefault(); setSaving(true);
    if (!taskForm.laborCharges || parseFloat(taskForm.laborCharges) < 0) {
      toast.error('Please enter valid labour charges.'); setSaving(false); return;
    }
    try {
      await addServiceTask(id, { ...taskForm, laborCharges: parseFloat(taskForm.laborCharges) || 0 });
      toast.success('Task added successfully.');
      setModal(null); setTaskForm({ taskName:'Oil Change', laborCharges:'', mechanicName:'' }); loadTasks();
    } catch { toast.error('Failed to add task.'); }
    finally { setSaving(false); }
  };

  const handleTaskStatus = async (taskId, status) => {
    try { await updateServiceTaskStatus(taskId, status); loadTasks(); toast.success('Task status updated.'); }
    catch { toast.error('Failed to update task status.'); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Remove this task? This cannot be undone.')) return;
    try { await deleteServiceTask(taskId); toast.success('Task removed.'); loadTasks(); }
    catch { toast.error('Failed to remove task.'); }
  };

  const totalLabour = tasks.reduce((sum, t) => sum + (t.laborCharges || 0), 0);

  // ── LOADING ───────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="page animate" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:300 }}>
      <span className="spinner" style={{ width:24, height:24 }} />
    </div>
  );

  // ── NOT FOUND ─────────────────────────────────────────────────────────────
  if (notFound || !job) return (
    <div className="page animate">
      <button className="btn btn-ghost btn-xs" onClick={() => navigate('/jobcards')} style={{ color:'var(--text-tertiary)', padding:'4px 0', marginBottom:16 }}>← Back to Job Cards</button>
      <div style={{ textAlign:'center', padding:'60px 0' }}>
        <div style={{ fontSize:32, marginBottom:12 }}>🔍</div>
        <div style={{ fontSize:16, fontWeight:700, marginBottom:6 }}>Job card not found</div>
        <div style={{ fontSize:13, color:'var(--text-tertiary)', marginBottom:20 }}>
          This job card may have been deleted or the ID is invalid.
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/jobcards')}>Back to Job Cards</button>
      </div>
    </div>
  );

  return (
    <div className="page animate">
      {/* Breadcrumb */}
      <div style={{ marginBottom:6 }}>
        <button className="btn btn-ghost btn-xs" onClick={() => navigate('/jobcards')} style={{ color:'var(--text-tertiary)', padding:'4px 0' }}>
          ← Job Cards
        </button>
      </div>

      {/* Header */}
      <div className="pg-head" style={{ marginBottom:16 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
            <div className="pg-title mono" style={{ fontSize:20 }}>{job.jobCardNumber}</div>
            <span className={`status ${STATUS_CLS[job.status]}`}>{job.status?.replace(/_/g,' ')}</span>
          </div>
          <div className="pg-sub" style={{ marginTop:4 }}>
            {job.vehicleNumber} · {job.customerName}
            {job.serviceDate && <> · Date: {job.serviceDate}</>}
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {canEdit && <button className="btn btn-secondary btn-sm" onClick={openEdit}>Edit Details</button>}
          {canTask && <button className="btn btn-primary btn-sm" onClick={() => setModal('task')}>+ Add Task</button>}
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:16, marginBottom:16 }}>
        {/* Job Info Card */}
        <div className="card">
          <div className="card-header"><div className="card-title">Job Information</div></div>
          <div className="card-body">
            <div className="g2" style={{ gap:14 }}>
              <div className="detail-pair"><div className="detail-key">Customer</div><div className="detail-val" style={{ fontWeight:600 }}>{job.customerName}</div></div>
              <div className="detail-pair"><div className="detail-key">Vehicle</div><div className="detail-val mono" style={{ color:'var(--accent)', fontWeight:700 }}>{job.vehicleNumber}</div></div>
              <div className="detail-pair"><div className="detail-key">Service Type</div><div className="detail-val"><span className="chip">{TYPE_LABEL[job.serviceType] || job.serviceType}</span></div></div>
              <div className="detail-pair"><div className="detail-key">Service Advisor</div><div className="detail-val">{job.serviceAdvisorName || '—'}</div></div>
              <div className="detail-pair"><div className="detail-key">Assigned Mechanic</div><div className="detail-val">{job.assignedMechanic || '—'}</div></div>
              <div className="detail-pair"><div className="detail-key">Est. Delivery Date</div><div className="detail-val mono">{job.estimatedDeliveryDate || '—'}</div></div>
              <div className="detail-pair"><div className="detail-key">Estimated Cost</div><div className="detail-val">{job.estimatedCost ? `₹${Number(job.estimatedCost).toLocaleString()}` : '—'}</div></div>
              <div className="detail-pair"><div className="detail-key">Final Cost</div><div className="detail-val">{job.finalCost ? `₹${Number(job.finalCost).toLocaleString()}` : <span style={{ color:'var(--text-tertiary)', fontStyle:'italic' }}>Pending</span>}</div></div>
            </div>

            {job.complaintDescription && (
              <>
                <div className="sep" style={{ margin:'14px 0' }} />
                <div className="detail-pair">
                  <div className="detail-key">Reported Issues / Complaints</div>
                  <div className="detail-val" style={{ color:'var(--text-secondary)', lineHeight:1.7, marginTop:3, whiteSpace:'pre-wrap' }}>{job.complaintDescription}</div>
                </div>
              </>
            )}

            {(job.serviceNotes || job.completionDetails) && (
              <>
                <div className="sep" style={{ margin:'14px 0' }} />
                {job.serviceNotes && (
                  <div className="detail-pair" style={{ marginBottom:10 }}>
                    <div className="detail-key">Service Notes</div>
                    <div className="detail-val" style={{ color:'var(--text-secondary)', lineHeight:1.7, marginTop:3, whiteSpace:'pre-wrap' }}>{job.serviceNotes}</div>
                  </div>
                )}
                {job.completionDetails && (
                  <div className="detail-pair">
                    <div className="detail-key">Completion Details</div>
                    <div className="detail-val" style={{ color:'var(--text-secondary)', lineHeight:1.7, marginTop:3, whiteSpace:'pre-wrap' }}>{job.completionDetails}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Status Panel */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Job Status</div>
          </div>
          <div style={{ padding:'10px 12px', display:'flex', flexDirection:'column', gap:4 }}>
            {STATUS_OPTS.map(s => (
              <button key={s}
                className="btn btn-ghost btn-sm"
                style={{
                  justifyContent:'flex-start', gap:8,
                  ...(job.status === s ? { background:'var(--blue-50)', border:'1px solid var(--blue-200)' } : {}),
                  cursor: !canStatus || s === job.status ? 'not-allowed' : 'pointer',
                  opacity: !canStatus && s !== job.status ? 0.5 : 1,
                }}
                onClick={() => canStatus && s !== job.status && updateStatus(s)}
                disabled={!canStatus || s === job.status}
              >
                <span className={`status ${STATUS_CLS[s]}`}>{s.replace(/_/g,' ')}</span>
                {job.status === s && <span style={{ marginLeft:'auto', fontSize:10, color:'var(--text-tertiary)' }}>● Current</span>}
              </button>
            ))}
          </div>
          {!canStatus && (
            <div style={{ padding:'8px 12px 12px', borderTop:'1px solid var(--border)' }}>
              <p style={{ fontSize:11, color:'var(--text-tertiary)', margin:0 }}>Your role cannot update job status.</p>
            </div>
          )}
        </div>
      </div>

      {/* Service Tasks */}
      <div className="table-wrap">
        <div className="card-header">
          <div>
            <div className="card-title">Service Tasks & Labour</div>
            {tasks.length > 0 && (
              <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2 }}>
                Total Labour: <strong style={{ color:'var(--text-primary)' }}>₹{totalLabour.toLocaleString()}</strong>
              </div>
            )}
          </div>
          {canTask && (
            <button className="btn btn-secondary btn-xs" onClick={() => setModal('task')}>+ Add Task</button>
          )}
        </div>

        {tasks.length === 0 ? (
          <div className="empty">
            <p className="empty-text">No service tasks added yet.{canTask && ' Click "+ Add Task" to add one.'}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Task</th><th>Mechanic</th><th>Labour (₹)</th><th>Status</th>{canTask && <th></th>}</tr>
            </thead>
            <tbody>
              {tasks.map(t => (
                <tr key={t.id}>
                  <td style={{ fontWeight:600 }}>{t.taskName}</td>
                  <td style={{ color:'var(--text-secondary)' }}>{t.mechanicName || '—'}</td>
                  <td className="mono">₹{(t.laborCharges || 0).toLocaleString()}</td>
                  <td>
                    {canTask ? (
                      <select className="input" style={{ fontSize:11, padding:'4px 24px 4px 8px', width:'auto', minWidth:120 }}
                        value={t.status} onChange={e => handleTaskStatus(t.id, e.target.value)}>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      <span className="chip">{t.status}</span>
                    )}
                  </td>
                  {canTask && (
                    <td>
                      <button className="btn btn-danger btn-xs" onClick={() => handleDeleteTask(t.id)}>Remove</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* EDIT MODAL */}
      {modal === 'edit' && (
        <Modal title="Edit Job Card" onClose={() => setModal(null)}>
          <form onSubmit={saveEdit}>
            <div className="modal-body">
              <div className="g2">
                <div className="field">
                  <label className="field-label">Assigned Mechanic</label>
                  <input className="input" value={editForm.assignedMechanic} onChange={e => setEditForm(f=>({...f,assignedMechanic:e.target.value}))} placeholder="Mechanic name" />
                </div>
                <div className="field">
                  <label className="field-label">Est. Delivery Date</label>
                  <input className="input" type="date" value={editForm.estimatedDeliveryDate} onChange={e => setEditForm(f=>({...f,estimatedDeliveryDate:e.target.value}))} />
                </div>
              </div>
              <div className="g2">
                <div className="field">
                  <label className="field-label">Estimated Cost (₹)</label>
                  <input className="input" type="number" value={editForm.estimatedCost} onChange={e => setEditForm(f=>({...f,estimatedCost:e.target.value}))} placeholder="0.00" />
                </div>
                <div className="field">
                  <label className="field-label">Final Cost (₹)</label>
                  <input className="input" type="number" value={editForm.finalCost} onChange={e => setEditForm(f=>({...f,finalCost:e.target.value}))} placeholder="0.00" />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Service Notes</label>
                <textarea className="input" rows={3} value={editForm.serviceNotes} onChange={e => setEditForm(f=>({...f,serviceNotes:e.target.value}))} placeholder="Notes about the service…" />
              </div>
              <div className="field">
                <label className="field-label">Completion Details</label>
                <textarea className="input" rows={3} value={editForm.completionDetails} onChange={e => setEditForm(f=>({...f,completionDetails:e.target.value}))} placeholder="Details when job is completed…" />
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* ADD TASK MODAL */}
      {modal === 'task' && (
        <Modal title="Add Service Task" onClose={() => setModal(null)}>
          <form onSubmit={saveTask}>
            <div className="modal-body">
              <div className="field">
                <label className="field-label">Task Name</label>
                <select className="input" value={taskForm.taskName} onChange={e => setTaskForm(f=>({...f,taskName:e.target.value}))}>
                  {TASK_NAMES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="g2">
                <div className="field">
                  <label className="field-label">Labour Charges (₹) *</label>
                  <input className="input" type="number" min="0" step="0.01" value={taskForm.laborCharges}
                    onChange={e => setTaskForm(f=>({...f,laborCharges:e.target.value}))} placeholder="0.00" required />
                </div>
                <div className="field">
                  <label className="field-label">Mechanic Name</label>
                  <input className="input" value={taskForm.mechanicName} onChange={e => setTaskForm(f=>({...f,mechanicName:e.target.value}))} placeholder="Who does this task" />
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Adding…' : 'Add Task'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
