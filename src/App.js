import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import Equity from './pages/Equity';
import MutualFunds from './pages/MutualFunds';
import FixedDeposits from './pages/FixedDeposits';

const NAV = [
  { key: 'home',   label: 'Home',          icon: '\u29c6' },
  { key: 'equity', label: 'Equity',         icon: '\u25c8' },
  { key: 'mf',     label: 'Mutual Funds',   icon: '\u25ce' },
  { key: 'fd',     label: 'Fixed Deposits', icon: '\u25a3' },
];

const STYLES = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:        #f5f7fa;
    --sidebar:   #ffffff;
    --surface:   #ffffff;
    --card:      #ffffff;
    --border:    #e8ecf0;
    --border-md: #d1d9e0;
    --primary:   #1a56db;
    --primary-lt:#eff4ff;
    --amber:     #d97706;
    --amber-lt:  #fffbeb;
    --red:       #dc2626;
    --red-lt:    #fef2f2;
    --green:     #059669;
    --green-lt:  #ecfdf5;
    --blue:      #2563eb;
    --blue-lt:   #eff6ff;
    --text:      #111827;
    --text-md:   #374151;
    --muted:     #6b7280;
    --muted-lt:  #9ca3af;
    --mono:      'IBM Plex Mono', 'JetBrains Mono', monospace;
    --sans:      'Inter', system-ui, sans-serif;
    --display:   'Plus Jakarta Sans', 'Inter', sans-serif;
    --num:       'DM Mono', 'IBM Plex Mono', monospace;
  }
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&family=IBM+Plex+Mono:wght@300;400;500&family=DM+Mono:wght@300;400;500&display=swap');

  html, body, #root { height: 100%; }
  body { background: var(--bg); color: var(--text); font-family: var(--sans); font-size: 14px; line-height: 1.6; overflow: hidden; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border-md); border-radius: 3px; }

  .app { display: flex; height: 100vh; overflow: hidden; }

  .sidebar { width: 240px; min-width: 240px; height: 100vh; background: var(--sidebar); border-right: 1px solid var(--border); display: flex; flex-direction: column; box-shadow: 2px 0 8px rgba(0,0,0,0.04); }
  .sidebar-logo { padding: 24px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; }
  .logo-mark { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
  .logo-text { display: flex; flex-direction: column; }
  .logo-title { font-family: var(--display); font-weight: 700; font-size: 14px; color: var(--text); letter-spacing: -0.3px; }
  .logo-sub { font-family: var(--mono); font-size: 9px; color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; margin-top: 1px; }

  .sidebar-nav { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 3px; }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; transition: all 0.15s ease; font-size: 13px; font-weight: 400; color: var(--muted); border: 1px solid transparent; user-select: none; }
  .nav-item:hover { color: var(--text-md); background: var(--bg); }
  .nav-item.active { color: var(--primary); background: var(--primary-lt); border-color: rgba(26,86,219,0.15); font-weight: 500; }
  .nav-icon { font-size: 15px; width: 20px; text-align: center; flex-shrink: 0; }
  .sidebar-footer { padding: 14px 20px; border-top: 1px solid var(--border); font-family: var(--mono); font-size: 9px; color: var(--muted-lt); letter-spacing: 0.1em; }

  .main { flex: 1; overflow-y: auto; background: var(--bg); }
  .page { padding: 32px 36px; min-height: 100%; animation: fadeIn 0.25s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

  .page-header { margin-bottom: 28px; }
  .page-greeting { font-family: var(--mono); font-size: 10px; color: var(--primary); letter-spacing: 0.18em; text-transform: uppercase; margin-bottom: 5px; }
  .page-title { font-family: var(--display); font-size: 26px; font-weight: 700; color: var(--text); letter-spacing: -0.5px; line-height: 1.15; }

  .stats-grid { display: grid; gap: 14px; margin-bottom: 24px; }
  .stats-grid-2 { grid-template-columns: repeat(2, 1fr); }
  .stats-grid-3 { grid-template-columns: repeat(3, 1fr); }
  .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 18px 20px; transition: box-shadow 0.2s, border-color 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
  .stat-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-color: var(--border-md); }
  .stat-label { font-family: var(--mono); font-size: 10px; color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 8px; }
  .stat-value { font-family: var(--num); font-size: 22px; font-weight: 500; color: var(--text); letter-spacing: -0.5px; line-height: 1; }
  .stat-value.primary { color: var(--primary); }
  .stat-value.green   { color: var(--green); }
  .stat-value.amber   { color: var(--amber); }
  .stat-value.blue    { color: var(--blue); }
  .stat-sub { font-family: var(--mono); font-size: 10px; color: var(--muted-lt); margin-top: 6px; }

  .section { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
  .section-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--border); }
  .section-title { font-family: var(--display); font-size: 14px; font-weight: 600; color: var(--text); }
  .section-sub { font-family: var(--mono); font-size: 10px; color: var(--muted); margin-top: 2px; }

  .btn { display: inline-flex; align-items: center; gap: 5px; padding: 8px 16px; border-radius: 7px; border: none; cursor: pointer; font-family: var(--sans); font-size: 12px; font-weight: 500; transition: all 0.15s ease; }
  .btn-primary { background: var(--primary); color: #fff; box-shadow: 0 1px 3px rgba(26,86,219,0.3); }
  .btn-primary:hover { background: #1e40af; transform: translateY(-1px); }
  .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
  .btn-ghost:hover { color: var(--text); border-color: var(--border-md); background: var(--bg); }
  .btn-danger { background: var(--red-lt); color: var(--red); border: 1px solid rgba(220,38,38,0.2); font-size: 11px; padding: 5px 10px; }
  .btn-danger:hover { background: #fee2e2; }
  .btn-edit { background: var(--amber-lt); color: var(--amber); border: 1px solid rgba(217,119,6,0.2); font-size: 11px; padding: 5px 10px; }
  .btn-edit:hover { background: #fef3c7; }

  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th { font-family: var(--mono); font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); font-weight: 400; padding: 11px 18px; text-align: left; border-bottom: 1px solid var(--border); background: #fafbfc; white-space: nowrap; }
  td { padding: 12px 18px; border-bottom: 1px solid var(--border); font-size: 13px; color: var(--text-md); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #fafbfc; }
  .td-mono  { font-family: var(--num); font-size: 12px; color: var(--muted); }
  .td-green { font-family: var(--num); font-size: 13px; color: var(--green); font-weight: 500; }
  .td-amber { font-family: var(--num); font-size: 12px; color: var(--amber); }
  .td-blue  { font-family: var(--num); font-size: 12px; color: var(--blue); }
  .empty-row td { text-align: center; padding: 40px; color: var(--muted-lt); font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; }

  .tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); padding: 0 20px; background: #fafbfc; }
  .tab { padding: 12px 18px; cursor: pointer; font-family: var(--sans); font-size: 12px; font-weight: 500; color: var(--muted); border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all 0.15s; }
  .tab:hover { color: var(--text-md); }
  .tab.active { color: var(--primary); border-bottom-color: var(--primary); }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.2s ease; }
  .modal { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 28px; width: 480px; max-width: 92vw; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.15); animation: slideUp 0.22s ease; }
  .modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; }
  .modal-title { font-family: var(--display); font-size: 17px; font-weight: 700; color: var(--text); }
  .modal-close { background: var(--bg); border: 1px solid var(--border); color: var(--muted); cursor: pointer; font-size: 16px; line-height: 1; padding: 5px 9px; border-radius: 6px; transition: all 0.15s; }
  .modal-close:hover { background: var(--border); color: var(--text); }

  .form-group { margin-bottom: 16px; }
  .form-label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); display: block; margin-bottom: 6px; }
  .form-input, .form-select { width: 100%; padding: 9px 12px; background: var(--bg); border: 1px solid var(--border); border-radius: 7px; color: var(--text); font-family: var(--sans); font-size: 13px; outline: none; transition: border-color 0.15s, box-shadow 0.15s; appearance: none; }
  .form-input:focus, .form-select:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(26,86,219,0.1); background: #fff; }
  .form-input.error, .form-select.error { border-color: var(--red); }
  .form-error { font-family: var(--mono); font-size: 10px; color: var(--red); margin-top: 4px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .form-total { background: var(--primary-lt); border: 1px solid rgba(26,86,219,0.2); border-radius: 8px; padding: 12px 14px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; }
  .form-total-label { font-family: var(--mono); font-size: 10px; color: var(--primary); letter-spacing: 0.1em; text-transform: uppercase; }
  .form-total-value { font-family: var(--num); font-size: 20px; font-weight: 500; color: var(--primary); }
  .form-footer { display: flex; gap: 8px; justify-content: flex-end; margin-top: 6px; }

  .toast { position: fixed; bottom: 24px; right: 24px; z-index: 2000; padding: 12px 18px; border-radius: 10px; font-family: var(--sans); font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 8px; animation: slideUp 0.3s ease; box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
  .toast.success { background: var(--green-lt); border: 1px solid rgba(5,150,105,0.3); color: var(--green); }
  .toast.error   { background: var(--red-lt);   border: 1px solid rgba(220,38,38,0.3);  color: var(--red); }

  .chart-wrap { padding: 20px; }

  .badge { display: inline-block; padding: 3px 8px; border-radius: 5px; font-family: var(--mono); font-size: 10px; font-weight: 500; letter-spacing: 0.06em; }
  .badge-green { background: var(--green-lt);  color: var(--green);  border: 1px solid rgba(5,150,105,0.2); }
  .badge-amber { background: var(--amber-lt);  color: var(--amber);  border: 1px solid rgba(217,119,6,0.2); }
  .badge-blue  { background: var(--blue-lt);   color: var(--blue);   border: 1px solid rgba(37,99,235,0.2); }
  .badge-red   { background: var(--red-lt);    color: var(--red);    border: 1px solid rgba(220,38,38,0.2); }

  .loading-wrap { display: flex; align-items: center; justify-content: center; min-height: 60vh; }
  .loading-text { font-family: var(--mono); color: var(--muted-lt); font-size: 11px; letter-spacing: 0.2em; }

  /* NAME PROMPT */
  .name-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.55); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 9999; animation: fadeIn 0.3s ease; }
  .name-modal { background: #fff; border: 1px solid var(--border); border-radius: 20px; padding: 40px; width: 420px; max-width: 92vw; box-shadow: 0 24px 64px rgba(0,0,0,0.15); animation: slideUp 0.3s ease; text-align: center; }
  .name-modal-logo { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; margin: 0 auto 20px; display: block; box-shadow: 0 4px 16px rgba(0,0,0,0.12); }
  .name-modal-title { font-family: var(--display); font-size: 22px; font-weight: 700; color: var(--text); margin-bottom: 8px; }
  .name-modal-sub { font-family: var(--sans); font-size: 13px; color: var(--muted); margin-bottom: 28px; line-height: 1.6; }
  .name-modal-input { width: 100%; padding: 12px 16px; background: var(--bg); border: 2px solid var(--border); border-radius: 10px; color: var(--text); font-family: var(--sans); font-size: 15px; outline: none; transition: border-color 0.15s, box-shadow 0.15s; text-align: center; margin-bottom: 6px; }
  .name-modal-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(26,86,219,0.1); background: #fff; }
  .name-modal-input.error { border-color: var(--red); }
  .name-modal-error { font-family: var(--mono); font-size: 10px; color: var(--red); margin-bottom: 14px; letter-spacing: 0.05em; height: 16px; }
  .name-modal-btn { width: 100%; padding: 13px; background: var(--primary); color: #fff; border: none; border-radius: 10px; cursor: pointer; font-family: var(--sans); font-size: 14px; font-weight: 600; transition: all 0.15s; margin-top: 10px; box-shadow: 0 2px 8px rgba(26,86,219,0.3); }
  .name-modal-btn:hover { background: #1e40af; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(26,86,219,0.35); }
`;

const STORAGE_KEY = 'ims_user_name';

function NamePrompt({ onSave }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!value.trim()) { setError('Please enter your name to continue'); return; }
    localStorage.setItem(STORAGE_KEY, value.trim());
    onSave(value.trim());
  };

  return (
    <div className="name-overlay">
      <div className="name-modal">
        <img src="/logo.png" alt="IMS" className="name-modal-logo" />
        <div className="name-modal-title">Welcome to IMS</div>
        <div className="name-modal-sub">
          Your personal Investment Management System.<br />
          What should we call you?
        </div>
        <input
          className={`name-modal-input${error ? ' error' : ''}`}
          placeholder="Enter your name"
          value={value}
          onChange={e => { setValue(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          autoFocus
        />
        <div className="name-modal-error">{error}</div>
        <button className="name-modal-btn" onClick={handleSave}>Get Started</button>
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive]     = useState('home');
  const [userName, setUserName] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setUserName(saved);
  }, []);

  const renderPage = () => {
    switch (active) {
      case 'home':   return <Home userName={userName} />;
      case 'equity': return <Equity />;
      case 'mf':     return <MutualFunds />;
      case 'fd':     return <FixedDeposits />;
      default:       return <Home userName={userName} />;
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      {!userName && <NamePrompt onSave={setUserName} />}
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <img src="/logo.png" alt="IMS Logo" className="logo-mark" />
            <div className="logo-text">
              <div className="logo-title">Investment</div>
              <div className="logo-sub">Management System</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            {NAV.map(n => (
              <div key={n.key} className={`nav-item${active === n.key ? ' active' : ''}`} onClick={() => setActive(n.key)}>
                <span className="nav-icon">{n.icon}</span>
                <span>{n.label}</span>
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">v1.0.0 · {userName || 'IMS'}</div>
        </aside>
        <main className="main">{renderPage()}</main>
      </div>
    </>
  );
}
