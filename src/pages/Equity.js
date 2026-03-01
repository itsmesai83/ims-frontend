// src/pages/Equity.js
import { useState, useEffect, useCallback } from 'react';
import { getEquity, addEquity, updateEquity, deleteEquity } from '../services/api';
import Toast from '../components/Toast';

const fmt     = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
const EMPTY   = { stock_name: '', exchange: '', invested_date: '', price_per_share: '', quantity: '' };

export default function Equity() {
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
      const res = await getEquity();
      setRows(res.data.data);
      setTotal(res.data.totalInvested);
    } catch { showToast('Failed to load equity data', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const showToast = (message, type = 'success') => setToast({ message, type });
  const closeToast = () => setToast(null);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setModal(true); };
  const openEdit = (row) => { setForm({ stock_name: row.stock_name, exchange: row.exchange, invested_date: row.invested_date, price_per_share: row.price_per_share, quantity: row.quantity }); setEditing(row.id); setErrors({}); setModal(true); };
  const closeModal = () => { setModal(false); setErrors({}); };

  const validate = () => {
    const e = {};
    if (!form.stock_name.trim()) e.stock_name = 'Stock name is required';
    if (!form.exchange) e.exchange = 'Exchange is required';
    if (!form.invested_date) e.invested_date = 'Date is required';
    if (!form.price_per_share || Number(form.price_per_share) <= 0) e.price_per_share = 'Enter a valid price';
    if (!form.quantity || Number(form.quantity) <= 0) e.quantity = 'Enter a valid quantity';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    try {
      if (editing) {
        await updateEquity(editing, form);
        showToast('Stock updated successfully!');
      } else {
        await addEquity(form);
        showToast('Stock added successfully!');
      }
      closeModal();
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this stock entry?')) return;
    try {
      await deleteEquity(id);
      showToast('Stock deleted successfully!');
      load();
    } catch { showToast('Failed to delete entry', 'error'); }
  };

  const totalAmt = Number(form.price_per_share || 0) * Number(form.quantity || 0);

  if (loading) return <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}><div style={{ fontFamily: 'JetBrains Mono', color: 'var(--muted)', fontSize: 12, letterSpacing: '0.2em' }}>LOADING...</div></div>;

  return (
    <div className="page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="page-header">
        <div className="page-greeting">Portfolio</div>
        <div className="page-title">Equity <span>Investments</span></div>
      </div>

      <div className="stat-card" style={{ marginBottom: 28 }}>
        <div className="stat-label">Total Amount Invested in Equity</div>
        <div className="stat-value green">{fmt(total)}</div>
      </div>

      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title">Stock Holdings</div>
            <div className="section-sub">{rows.length} entr{rows.length !== 1 ? 'ies' : 'y'}</div>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Stock Name</th>
                <th>Exchange</th>
                <th>Invested Date</th>
                <th>Quantity</th>
                <th>Price / Share</th>
                <th>Total Invested</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr className="empty-row"><td colSpan={7}>No equity entries yet — click ADD to get started</td></tr>
              ) : rows.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{r.stock_name}</td>
                  <td><span className={`badge ${r.exchange === 'NSE' ? 'badge-green' : 'badge-amber'}`}>{r.exchange}</span></td>
                  <td className="td-mono">{fmtDate(r.invested_date)}</td>
                  <td className="td-mono">{r.quantity}</td>
                  <td className="td-mono">{fmt(r.price_per_share)}</td>
                  <td className="td-green">{fmt(r.total_amount)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-edit" onClick={() => openEdit(r)}>Edit</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(r.id)}>Delete</button>
                    </div>
                  </td>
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
              <div className="modal-title">{editing ? 'Edit Stock' : 'Add Stock'}</div>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <div className="form-group">
              <label className="form-label">Stock Name</label>
              <input className={`form-input${errors.stock_name ? ' error' : ''}`} placeholder="e.g. Reliance Industries" value={form.stock_name} onChange={e => setForm({ ...form, stock_name: e.target.value })} />
              {errors.stock_name && <div className="form-error">{errors.stock_name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Exchange</label>
              <select className={`form-select${errors.exchange ? ' error' : ''}`} value={form.exchange} onChange={e => setForm({ ...form, exchange: e.target.value })}>
                <option value="">Select Exchange</option>
                <option value="NSE">National Stock Exchange (NSE)</option>
                <option value="BSE">Bombay Stock Exchange (BSE)</option>
              </select>
              {errors.exchange && <div className="form-error">{errors.exchange}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Invested Date</label>
              <input type="date" className={`form-input${errors.invested_date ? ' error' : ''}`} value={form.invested_date} onChange={e => setForm({ ...form, invested_date: e.target.value })} />
              {errors.invested_date && <div className="form-error">{errors.invested_date}</div>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price per Share (₹)</label>
                <input type="number" className={`form-input${errors.price_per_share ? ' error' : ''}`} placeholder="0.00" value={form.price_per_share} onChange={e => setForm({ ...form, price_per_share: e.target.value })} />
                {errors.price_per_share && <div className="form-error">{errors.price_per_share}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input type="number" className={`form-input${errors.quantity ? ' error' : ''}`} placeholder="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                {errors.quantity && <div className="form-error">{errors.quantity}</div>}
              </div>
            </div>

            <div className="form-total">
              <span className="form-total-label">Total Invested</span>
              <span>{fmt(totalAmt)}</span>
            </div>

            <div className="form-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Save Changes' : 'Add Stock'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
