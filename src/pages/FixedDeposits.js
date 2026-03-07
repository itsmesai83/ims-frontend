// src/pages/FixedDeposits.js
import { useState, useEffect, useCallback } from 'react';
import { getFD, addFD, updateFD, deleteFD } from '../services/api';
import Toast from '../components/Toast';

const fmt     = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
const EMPTY   = { bank_name: '', invested_date: '', amount_invested: '', tenure_months: '', maturity_date: '' };

// Auto-calculate maturity date from invested date + tenure months
const calcMaturityDate = (invested_date, tenure_months) => {
  if (!invested_date || !tenure_months || Number(tenure_months) <= 0) return '';
  const date = new Date(invested_date);
  date.setMonth(date.getMonth() + Number(tenure_months));
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

export default function FixedDeposits() {
  const [rows, setRows]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors]   = useState({});
  const [toast, setToast]     = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await getFD();
      setRows(res.data.data);
      setTotal(res.data.totalInvested);
    } catch { showToast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const showToast  = (message, type = 'success') => setToast({ message, type });
  const closeToast = () => setToast(null);
  const openAdd    = () => { setForm(EMPTY); setEditing(null); setErrors({}); setModal(true); };
  const openEdit   = (row) => {
    setForm({ bank_name: row.bank_name, invested_date: row.invested_date, amount_invested: row.amount_invested, tenure_months: row.tenure_months, maturity_date: row.maturity_date });
    setEditing(row.id); setErrors({}); setModal(true);
  };
  const closeModal = () => { setModal(false); setErrors({}); };

  // Handle form field changes — auto-calculate maturity date when invested_date or tenure_months change
  const handleFormChange = (field, value) => {
    const updated = { ...form, [field]: value };
    if (field === 'invested_date' || field === 'tenure_months') {
      const maturity = calcMaturityDate(
        field === 'invested_date' ? value : updated.invested_date,
        field === 'tenure_months' ? value : updated.tenure_months
      );
      updated.maturity_date = maturity;
    }
    setForm(updated);
  };

  const validate = () => {
    const e = {};
    if (!form.bank_name.trim()) e.bank_name = 'Bank name is required';
    if (!form.invested_date) e.invested_date = 'Invested date is required';
    if (!form.amount_invested || Number(form.amount_invested) <= 0) e.amount_invested = 'Enter a valid amount';
    if (!form.tenure_months || Number(form.tenure_months) <= 0) e.tenure_months = 'Enter a valid tenure';
    if (!form.maturity_date) e.maturity_date = 'Maturity date is required';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    try {
      if (editing) { await updateFD(editing, form); showToast('Fixed deposit updated successfully!'); }
      else { await addFD(form); showToast('Fixed deposit added successfully!'); }
      closeModal(); load();
    } catch (err) { showToast(err.response?.data?.message || 'Operation failed', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fixed deposit?')) return;
    try { await deleteFD(id); showToast('Fixed deposit deleted!'); load(); }
    catch { showToast('Failed to delete entry', 'error'); }
  };

  if (loading) return <div className="loading-wrap"><div className="loading-text">LOADING...</div></div>;

  return (
    <div className="page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="page-header">
        <div className="page-greeting">Portfolio</div>
        <div className="page-title">Fixed Deposits</div>
      </div>

      <div className="stat-card" style={{ marginBottom: 24 }}>
        <div className="stat-label">Total Amount Invested in Fixed Deposits</div>
        <div className="stat-value green">{fmt(total)}</div>
      </div>

      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title">Fixed Deposit Holdings</div>
            <div className="section-sub">{rows.length} entr{rows.length !== 1 ? 'ies' : 'y'}</div>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Bank Name</th><th>Invested Date</th><th>Amount Invested</th><th>Tenure</th><th>Maturity Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>No fixed deposits yet — click ADD to get started</td></tr>
              ) : rows.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500, color: '#111827' }}>{r.bank_name}</td>
                  <td className="td-mono">{fmtDate(r.invested_date)}</td>
                  <td className="td-green">{fmt(r.amount_invested)}</td>
                  <td><span className="badge badge-blue">{r.tenure_months} mo</span></td>
                  <td className="td-mono">{fmtDate(r.maturity_date)}</td>
                  <td><div style={{ display: 'flex', gap: 6 }}><button className="btn btn-edit" onClick={() => openEdit(r)}>Edit</button><button className="btn btn-danger" onClick={() => handleDelete(r.id)}>Delete</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target.className === 'modal-overlay' && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Fixed Deposit' : 'Add Fixed Deposit'}</div>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <div className="form-group">
              <label className="form-label">Bank Name</label>
              <input className={`form-input${errors.bank_name ? ' error' : ''}`} placeholder="e.g. HDFC Bank" value={form.bank_name} onChange={e => handleFormChange('bank_name', e.target.value)} />
              {errors.bank_name && <div className="form-error">{errors.bank_name}</div>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Invested Date</label>
                <input type="date" className={`form-input${errors.invested_date ? ' error' : ''}`} value={form.invested_date} onChange={e => handleFormChange('invested_date', e.target.value)} />
                {errors.invested_date && <div className="form-error">{errors.invested_date}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Amount Invested (₹)</label>
                <input type="number" className={`form-input${errors.amount_invested ? ' error' : ''}`} placeholder="0.00" value={form.amount_invested} onChange={e => handleFormChange('amount_invested', e.target.value)} />
                {errors.amount_invested && <div className="form-error">{errors.amount_invested}</div>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tenure (Months)</label>
                <input type="number" className={`form-input${errors.tenure_months ? ' error' : ''}`} placeholder="12" value={form.tenure_months} onChange={e => handleFormChange('tenure_months', e.target.value)} />
                {errors.tenure_months && <div className="form-error">{errors.tenure_months}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Maturity Date (Auto-calculated)</label>
                <input type="date" className={`form-input${errors.maturity_date ? ' error' : ''}`} value={form.maturity_date} onChange={e => handleFormChange('maturity_date', e.target.value)} />
                {errors.maturity_date && <div className="form-error">{errors.maturity_date}</div>}
              </div>
            </div>

            <div className="form-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Save Changes' : 'Add Deposit'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
