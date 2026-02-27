import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const ROLE_LABELS = { ADMIN:'Administrator', SERVICE_ADVISOR:'Service Advisor', MECHANIC:'Mechanic', CASHIER:'Cashier' };
const ROLE_COLORS = { ADMIN:'#1a73e8', SERVICE_ADVISOR:'#1e8e3e', MECHANIC:'#e37400', CASHIER:'#8430ce' };

export default function Layout() {
  const { user, logoutUser, canSeeNav } = useAuth();
  const navigate = useNavigate();
  const initials   = user?.email?.slice(0, 2).toUpperCase() || 'US';
  const roleColor  = ROLE_COLORS[user?.role] || '#5f6368';
  const roleLabel  = ROLE_LABELS[user?.role] || user?.role;

  const handleLogout = () => { logoutUser(); toast.success('Signed out successfully'); navigate('/login'); };

  const NL = ({ to, end, children }) => (
    <NavLink to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>{children}</NavLink>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand-mark">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3"/>
              <rect x="9" y="11" width="14" height="10" rx="2"/>
              <circle cx="12" cy="16" r="1"/><circle cx="20" cy="16" r="1"/>
            </svg>
          </div>
          <div>
            <div className="brand-name">AutoServe</div>
            <div className="brand-sub">Service Centre</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">Main</div>
          {canSeeNav('overview')   && <NL to="/" end><IconGrid /> Overview</NL>}
          {canSeeNav('customers')  && <NL to="/customers"><IconPeople /> Customers</NL>}
          {canSeeNav('vehicles')   && <NL to="/vehicles"><IconCar /> Vehicles</NL>}

          <div className="nav-section" style={{ marginTop:8 }}>Service</div>
          {canSeeNav('jobcards')   && <NL to="/jobcards"><IconDoc /> Job Cards</NL>}

          {canSeeNav('reports') && (
            <>
              <div className="nav-section" style={{ marginTop:8 }}>Analytics</div>
              <NL to="/reports"><IconChart /> Reports</NL>
            </>
          )}

          <div className="nav-section" style={{ marginTop:8 }}>System</div>
          <NL to="/settings"><IconSettings /> Settings</NL>
        </nav>

        <div className="sidebar-bottom">
          <div style={{ padding:'4px 8px 8px' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:5, background:`${roleColor}15`, border:`1px solid ${roleColor}30`, borderRadius:4, padding:'3px 8px' }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:roleColor }} />
              <span style={{ fontSize:11, fontWeight:700, color:roleColor }}>{roleLabel}</span>
            </div>
          </div>
          <div className="user-row">
            <div className="avatar" style={{ background:roleColor }}>{initials}</div>
            <div>
              <div className="user-name" style={{ maxWidth:130, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.email}</div>
              <div className="user-role">{roleLabel}</div>
            </div>
          </div>
          <div className="divider" />
          <button onClick={handleLogout} className="btn btn-ghost btn-sm"
            style={{ width:'100%', justifyContent:'flex-start', color:'var(--red-500)', gap:6 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <div className="main-content"><Outlet /></div>
      </div>
    </div>
  );
}

const IconGrid     = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
const IconPeople   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
const IconCar      = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="16" r="1"/><circle cx="20" cy="16" r="1"/></svg>;
const IconDoc      = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
const IconChart    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
const IconSettings = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>;
