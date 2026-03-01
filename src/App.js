import React, { useState } from 'react';
import Home from './pages/Home';
import Equity from './pages/Equity';
import MutualFunds from './pages/MutualFunds';
import FixedDeposits from './pages/FixedDeposits';

const NAV = [
  { key: 'home',   label: 'Home',           icon: '⬡' },
  { key: 'equity', label: 'Equity',          icon: '◈' },
  { key: 'mf',     label: 'Mutual Funds',    icon: '◎' },
  { key: 'fd',     label: 'Fixed Deposits',  icon: '▣' },
];

const STYLES = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:       #0b0f0e;
    --sidebar:  #0e1412;
    --surface:  #131a18;
    --card:     #182220;
    --border:   #1e2c28;
    --green:    #00c896;
    --green-lt: #00e8ad;
    --amber:    #f5a623;
    --red:      #e05555;
    --text:     #e8f0ee;
    --muted:    #6b8a82;
    --mono:     'JetBrains Mono', monospace;
    --sans:     'Inter', sans-serif;
    --display:  'Syne', sans-serif;
  }
  html, body, #root { height: 100%; }
  body { background: var(--bg); color: var(--text); font-family: var(--sans); font-size: 14px; line-height: 1.6; overflow: hidden; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--surface); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  .app { display: flex; height: 100vh; overflow: hidden; }

  /* ── SIDEBAR ── */
  .sidebar {
    width: 240px; min-width: 240px; height: 100vh;
    background: var(--sidebar);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    padding: 0;
    position: relative;
    overflow: hidden;
  }
  .sidebar::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, var(--green), transparent);
    opacity: 0.4;
  }
  .sidebar-logo {
    padding: 28px 24px 24px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 12px;
  }
  .logo-mark {
    width: 36px; height: 36px; border-radius: 8px;
    background: linear-gradient(135deg, var(--green), #007a5e);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--display); font-weight: 800; font-size: 14px;
    color: #000; letter-spacing: -0.5px; flex-shrink: 0;
  }
  .logo-text { display: flex; flex-direction: column; }
  .logo-title { font-family: var(--display); font-weight: 700; font-size: 15px; color: var(--text); letter-spacing: -0.3px; }
  .logo-sub { font-family: var(--mono); font-size: 9px; color: var(--muted); letter-spacing: 0.15em; text-transform: uppercase; margin-top: 1px; }

  .sidebar-nav { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 4px; }
  .nav-item {
    display: flex; align-items: center; gap: 12px;
    padding: 11px 14px; border-radius: 8px;
    cursor: pointer; transition: all 0.18s ease;
    font-size: 13px; font-weight: 400; color: var(--muted);
    position: relative; overflow: hidden; border: 1px solid transparent;
    user-select: none;
  }
  .nav-item:hover { color: var(--text); background: var(--surface); border-color: var(--border); }
  .nav-item.active {
    color: var(--green); background: rgba(0,200,150,0.08);
    border-color: rgba(0,200,150,0.2); font-weight: 500;
  }
  .nav-item.active::before {
    content: ''; position: absolute; left: 0; top: 20%; bottom: 20%;
    width: 2px; background: var(--green); border-radius: 0 2px 2px 0;
  }
  .nav-icon { font-size: 16px; width: 20px; text-align: center; flex-shrink: 0; }
  .nav-label { font-family: var(--sans); }

  .sidebar-footer {
    padding: 16px 24px;
    border-top: 1px solid var(--border);
    font-family: var(--mono); font-size: 9px;
    color: var(--muted); letter-spacing: 0.1em;
  }

  /* ── MAIN CONTENT ── */
  .main { flex: 1; overflow-y: auto; background: var(--bg); }

  /* ── PAGE WRAPPER ── */
  .page { padding: 36px 40px; min-height: 100%; animation: fadeIn 0.3s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

  /* ── PAGE HEADER ── */
  .page-header { margin-bottom: 32px; }
  .page-greeting { font-family: var(--mono); font-size: 11px; color: var(--green); letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 6px; }
  .page-title { font-family: var(--display); font-size: 28px; font-weight: 700; color: var(--text); letter-spacing: -0.5px; line-height: 1.1; }
  .page-title span { color: var(--green); }

  /* ── STAT CARDS ── */
  .stats-grid { display: grid; gap: 16px; margin-bottom: 28px; }
  .stats-grid-2 { grid-template-columns: repeat(2, 1fr); }
  .stats-grid-3 { grid-template-columns: repeat(3, 1fr); }
  .stats-grid-4 { grid-template-columns: repeat(4, 1fr); }
  .stat-card {
    background: var(--card); border: 1px solid var(--border); border-radius: 12px;
    padding: 20px 22px; position: relative; overflow: hidden; transition: border-color 0.2s;
  }
  .stat-card:hover { border-color: rgba(0,200,150,0.25); }
  .stat-card::after {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0,200,150,0.3), transparent);
  }
  .stat-label { font-family: var(--mono); font-size: 10px; color: var(--muted); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 8px; }
  .stat-value { font-family: var(--display); font-size: 24px; font-weight: 700; color: var(--text); letter-spacing: -0.5px; line-height: 1; }
  .stat-value.green { color: var(--green); }
  .stat-value.amber { color: var(--amber); }
  .stat-sub { font-family: var(--mono); font-size: 10px; color: var(--muted); margin-top: 6px; }

  /* ── SECTION ── */
  .section { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; margin-bottom: 24px; }
  .section-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 24px; border-bottom: 1px solid var(--border);
  }
  .section-title { font-family: var(--display); font-size: 15px; font-weight: 600; color: var(--text); }
  .section-sub { font-family: var(--mono); font-size: 10px; color: var(--muted); margin-top: 2px; letter-spacing: 0.08em; }

  /* ── BUTTON ── */
  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 9px 18px; border-radius: 7px; border: none; cursor: pointer;
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;
    transition: all 0.18s ease; font-weight: 400;
  }
  .btn-primary { background: var(--green); color: #000; }
  .btn-primary:hover { background: var(--green-lt); transform: translateY(-1px); }
  .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
  .btn-ghost:hover { color: var(--text); border-color: var(--muted); }
  .btn-danger { background: transparent; color: var(--red); border: 1px solid rgba(224,85,85,0.3); font-size: 10px; padding: 5px 10px; }
  .btn-danger:hover { background: rgba(224,85,85,0.1); }
  .btn-edit { background: transparent; color: var(--amber); border: 1px solid rgba(245,166,35,0.3); font-size: 10px; padding: 5px 10px; }
  .btn-edit:hover { background: rgba(245,166,35,0.1); }

  /* ── TABLE ── */
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.15em;
    text-transform: uppercase; color: var(--muted); font-weight: 400;
    padding: 12px 20px; text-align: left; border-bottom: 1px solid var(--border);
    white-space: nowrap;
  }
  td { padding: 13px 20px; border-bottom: 1px solid rgba(30,44,40,0.6); font-size: 13px; color: var(--text); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(0,200,150,0.03); }
  .td-mono { font-family: var(--mono); font-size: 12px; color: var(--muted); }
  .td-green { color: var(--green); font-family: var(--mono); font-size: 12px; font-weight: 500; }
  .td-amber { color: var(--amber); font-family: var(--mono); font-size: 11px; }
  .empty-row td { text-align: center; padding: 40px; color: var(--muted); font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; }

  /* ── TABS ── */
  .tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); padding: 0 24px; }
  .tab {
    padding: 14px 20px; cursor: pointer; font-family: var(--mono); font-size: 11px;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted);
    border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all 0.18s;
  }
  .tab:hover { color: var(--text); }
  .tab.active { color: var(--green); border-bottom-color: var(--green); }

  /* ── MODAL ── */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center; z-index: 1000;
    animation: fadeIn 0.2s ease;
  }
  .modal {
    background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
    padding: 32px; width: 480px; max-width: 90vw; max-height: 90vh; overflow-y: auto;
    position: relative;
    animation: slideUp 0.25s ease;
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  .modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
  .modal-title { font-family: var(--display); font-size: 18px; font-weight: 700; color: var(--text); }
  .modal-close { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 20px; line-height: 1; padding: 4px; transition: color 0.2s; }
  .modal-close:hover { color: var(--text); }

  /* ── FORM ── */
  .form-group { margin-bottom: 18px; }
  .form-label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; color: var(--muted); display: block; margin-bottom: 7px; }
  .form-input, .form-select {
    width: 100%; padding: 10px 14px; background: var(--card); border: 1px solid var(--border);
    border-radius: 8px; color: var(--text); font-family: var(--sans); font-size: 13px;
    outline: none; transition: border-color 0.18s; appearance: none;
  }
  .form-input:focus, .form-select:focus { border-color: var(--green); }
  .form-input.error, .form-select.error { border-color: var(--red); }
  .form-error { font-family: var(--mono); font-size: 10px; color: var(--red); margin-top: 5px; letter-spacing: 0.05em; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .form-total {
    background: rgba(0,200,150,0.08); border: 1px solid rgba(0,200,150,0.2);
    border-radius: 8px; padding: 12px 14px;
    font-family: var(--display); font-size: 18px; font-weight: 700; color: var(--green);
    margin-bottom: 18px; display: flex; align-items: center; justify-content: space-between;
  }
  .form-total-label { font-family: var(--mono); font-size: 10px; color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; }
  .form-footer { display: flex; gap: 10px; justify-content: flex-end; margin-top: 8px; }

  /* ── TOAST ── */
  .toast {
    position: fixed; bottom: 28px; right: 28px; z-index: 2000;
    padding: 14px 20px; border-radius: 10px; font-family: var(--mono); font-size: 12px;
    letter-spacing: 0.05em; display: flex; align-items: center; gap: 10px;
    animation: slideUp 0.3s ease;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  }
  .toast.success { background: rgba(0,200,150,0.15); border: 1px solid rgba(0,200,150,0.4); color: var(--green-lt); }
  .toast.error   { background: rgba(224,85,85,0.15);  border: 1px solid rgba(224,85,85,0.4);  color: #ff8080; }

  /* ── CHART ── */
  .chart-wrap { padding: 24px; }

  /* ── BADGE ── */
  .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; }
  .badge-green { background: rgba(0,200,150,0.12); color: var(--green); border: 1px solid rgba(0,200,150,0.2); }
  .badge-amber { background: rgba(245,166,35,0.12); color: var(--amber); border: 1px solid rgba(245,166,35,0.2); }
  .badge-blue  { background: rgba(80,160,255,0.12); color: #80c8ff; border: 1px solid rgba(80,160,255,0.2); }
`;

export default function App() {
  const [active, setActive] = useState('home');

  const renderPage = () => {
    switch (active) {
      case 'home':   return <Home />;
      case 'equity': return <Equity />;
      case 'mf':     return <MutualFunds />;
      case 'fd':     return <FixedDeposits />;
      default:       return <Home />;
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-mark">IMS</div>
            <div className="logo-text">
              <div className="logo-title">Investment</div>
              <div className="logo-sub">Management System</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            {NAV.map(n => (
              <div
                key={n.key}
                className={`nav-item${active === n.key ? ' active' : ''}`}
                onClick={() => setActive(n.key)}
              >
                <span className="nav-icon">{n.icon}</span>
                <span className="nav-label">{n.label}</span>
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">v1.0.0 &nbsp;·&nbsp; Sairam S.</div>
        </aside>
        <main className="main">{renderPage()}</main>
      </div>
    </>
  );
}
