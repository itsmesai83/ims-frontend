// src/pages/MutualFunds.js
import { useState, useEffect, useCallback } from 'react';
import { getMFSummary, getSIP, addSIP, updateSIP, deleteSIP, getLumpsum, addLumpsum, updateLumpsum, deleteLumpsum } from '../services/api';
import Toast from '../components/Toast';

const fmt     = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const EMPTY_SIP     = { fund_name: '', sip_amount: '', frequency: '', sip_date: '' };
const EMPTY_LUMPSUM = { fund_name: '', amount_invested: '', purchased_date: '' };

// Calculate installments paid till today
const calcInstallments = (sip_date, frequency) => {
  const today = new Date();
  const start = new Date(sip_date);
  if (start > today) return 1;
  if (frequency === 'Monthly') {
    const months = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
    return Math.floor(months) + 1;
  } else if (frequency === 'Quarterly') {
    const months = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
    return Math.floor(months / 3) + 1;
  } else if (frequency === 'Yearly') {
    return Math.floor(today.getFullYear() - start.getFullYear()) + 1;
  }
  return 1;
};

export default function MutualFunds() {
  const [tab, setTab]         = useState('sip');
  const [summary, setSummary] = useState(null);
  const [sipRows, setSipRows] = useState([]);
  const [lsRows, setLsRows]   = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState(EMPTY_SIP);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors]   = useState({});
  const [toast, setToast]     = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [sumRes, sipRes, lsRes] = await Promise.all([getMFSummary(), getSIP(), getLumpsum()]);
      setSummary(sumRes.data.data);
      setSipRows(sipRes.data.data);
      setLsRows(lsRes.data.data);
    } catch { showToast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const showToast  = (message, type = 'success') => setToast({ message, type });
  const closeToast = () => setToast(null);
  const openAdd    = () => { setForm(tab === 'sip' ? EMPTY_SIP : EMPTY_LUMPSUM); setEditing(null); setErrors({}); setModal(true); };
  const openEdit   = (row) => {
    if (tab === 'sip') setForm({ fund_name: row.fund_name, sip_amount: row.sip_amount, frequency: row.frequency, sip_date: row.sip_date });
    else setForm({ fund_name: row.fund_name, amount_invested: row.amount_invested, purchased_date: row.purchased_date });
    setEditing(row.id); setErrors({}); setModal(true);
  };
  const closeModal = () => { setModal(false); setErrors({}); };

  const validateSIP = () => {
    const e = {};
    if (!form.fund_name?.trim()) e.fund_name = 'Fund name is required';
    if (!form.sip_amount || Number(form.sip_amount) <= 0) e.sip_amount = 'Enter a valid SIP amount';
    if (!form.frequency) e.frequency = 'Frequency is required';
    if (!form.sip_date) e.sip_date = 'SIP date is required';
    return e;
  };

  const validateLumpsum = () => {
    const e = {};
    if (!form.fund_name?.trim()) e.fund_name = 'Fund name is required';
    if (!form.amount_invested || Number(form.amount_invested) <= 0) e.amount_invested = 'Enter a valid amount';
    if (!form.purchased_date) e.purchased_date = 'Purchase date is required';
    return e;
  };

  const handleSubmit = async () => {
    const e = tab === 'sip' ? validateSIP() : validateLumpsum();
    if (Object.keys(e).length) { setErrors(e); return; }
    try {
      if (tab === 'sip') { editing ? await updateSIP(editing, form) : await addSIP(form); showToast(editing ? 'SIP updated!' : 'SIP added successfully!'); }
      else { editing ? await updateLumpsum(editing, form) : await addLumpsum(form); showToast(editing ? 'Lumpsum updated!' : 'Lumpsum added successfully!'); }
      closeModal(); load();
    } catch (err) { showToast(err.response?.data?.message || 'Operation failed', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try { tab === 'sip' ? await deleteSIP(id) : await deleteLumpsum(id); showToast('Entry deleted!'); load(); }
    catch { showToast('Failed to delete entry', 'error'); }
  };

  // Calculate actual SIP total based on installments
  const sipInvested = sipRows.reduce((acc, sip) => {
    const inst = calcInstallments(sip.sip_date, sip.frequency);
    return acc + (Number(sip.sip_amount) * inst);
  }, 0);

  if (loading) return <div className="loading-wrap"><div className="loading-text">LOADING...</div></div>;

  return (
    <div className="page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="page-header">
        <div className="page-greeting">Portfolio</div>
        <div className="page-title">Mutual Funds</div>
      </div>

      <div className="stat-card" style={{ marginBottom: 16 }}>
        <div className="stat-label">Total Amount Invested in Mutual Funds</div>
        <div className="stat-value amber">{fmt((summary?.lumpsumTotal || 0) + sipInvested)}</div>
      </div>

      <div className="stats-grid stats-grid-2" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Total SIP Invested</div>
          <div className="stat-value primary">{fmt(sipInvested)}</div>
          <div className="stat-sub">Based on installments paid till today</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Lumpsum Invested</div>
          <div className="stat-value green">{fmt(summary?.lumpsumTotal)}</div>
        </div>
      </div>

      <div className="section">
        <div className="tabs">
          <div className={`tab${tab === 'sip' ? ' active' : ''}`} onClick={() => setTab('sip')}>SIP</div>
          <div className={`tab${tab === 'lumpsum' ? ' active' : ''}`} onClick={() => setTab('lumpsum')}>Lumpsum</div>
        </div>
        <div className="section-header">
          <div>
            <div className="section-title">{tab === 'sip' ? 'SIP Investments' : 'Lumpsum Investments'}</div>
            <div className="section-sub">{tab === 'sip' ? sipRows.length : lsRows.length} entr{(tab === 'sip' ? sipRows.length : lsRows.length) !== 1 ? 'ies' : 'y'}</div>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add</button>
        </div>
        <div className="table-wrap">
          {tab === 'sip' ? (
            <table>
              <thead><tr><th>Fund Name</th><th>SIP Amount</th><th>Frequency</th><th>SIP Date</th><th>Installments Paid</th><th>Total Invested</th><th>Actions</th></tr></thead>
              <tbody>
                {sipRows.length === 0 ? (
                  <tr className="empty-row"><td colSpan={7}>No SIP entries yet — click ADD to get started</td></tr>
                ) : sipRows.map(r => {
                  const inst = calcInstallments(r.sip_date, r.frequency);
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500, color: '#111827' }}>{r.fund_name}</td>
                      <td className="td-mono">{fmt(r.sip_amount)}</td>
                      <td><span className="badge badge-blue">{r.frequency}</span></td>
                      <td className="td-mono">{fmtDate(r.sip_date)}</td>
                      <td className="td-mono">{inst}</td>
                      <td className="td-green">{fmt(Number(r.sip_amount) * inst)}</td>
                      <td><div style={{ display: 'flex', gap: 6 }}><button className="btn btn-edit" onClick={() => openEdit(r)}>Edit</button><button className="btn btn-danger" onClick={() => handleDelete(r.id)}>Delete</button></div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table>
              <thead><tr><th>Fund Name</th><th>Amount Invested</th><th>Purchased Date</th><th>Actions</th></tr></thead>
              <tbody>
                {lsRows.length === 0 ? (
                  <tr className="empty-row"><td colSpan={4}>No lumpsum entries yet — click ADD to get started</td></tr>
                ) : lsRows.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500, color: '#111827' }}>{r.fund_name}</td>
                    <td className="td-green">{fmt(r.amount_invested)}</td>
                    <td className="td-mono">{fmtDate(r.purchased_date)}</td>
                    <td><div style={{ display: 'flex', gap: 6 }}><button className="btn btn-edit" onClick={() => openEdit(r)}>Edit</button><button className="btn btn-danger" onClick={() => handleDelete(r.id)}>Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target.className === 'modal-overlay' && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit' : 'Add'} {tab === 'sip' ? 'SIP' : 'Lumpsum'}</div>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="form-group">
              <label className="form-label">Fund Name</label>
              <input className={`form-input${errors.fund_name ? ' error' : ''}`} placeholder="e.g. HDFC Mid Cap Fund" value={form.fund_name} onChange={e => setForm({ ...form, fund_name: e.target.value })} />
              {errors.fund_name && <div className="form-error">{errors.fund_name}</div>}
            </div>
            {tab === 'sip' ? (
              <>
                <div className="form-group">
                  <label className="form-label">SIP Amount (₹)</label>
                  <input type="number" className={`form-input${errors.sip_amount ? ' error' : ''}`} placeholder="0.00" value={form.sip_amount} onChange={e => setForm({ ...form, sip_amount: e.target.value })} />
                  {errors.sip_amount && <div className="form-error">{errors.sip_amount}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Frequency</label>
                  <select className={`form-select${errors.frequency ? ' error' : ''}`} value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })}>
                    <option value="">Select Frequency</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                  {errors.frequency && <div className="form-error">{errors.frequency}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">SIP Date</label>
                  <input type="date" className={`form-input${errors.sip_date ? ' error' : ''}`} value={form.sip_date} onChange={e => setForm({ ...form, sip_date: e.target.value })} />
                  {errors.sip_date && <div className="form-error">{errors.sip_date}</div>}
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Amount Invested (₹)</label>
                  <input type="number" className={`form-input${errors.amount_invested ? ' error' : ''}`} placeholder="0.00" value={form.amount_invested} onChange={e => setForm({ ...form, amount_invested: e.target.value })} />
                  {errors.amount_invested && <div className="form-error">{errors.amount_invested}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Purchased Date</label>
                  <input type="date" className={`form-input${errors.purchased_date ? ' error' : ''}`} value={form.purchased_date} onChange={e => setForm({ ...form, purchased_date: e.target.value })} />
                  {errors.purchased_date && <div className="form-error">{errors.purchased_date}</div>}
                </div>
              </>
            )}
            <div className="form-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Save Changes' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
