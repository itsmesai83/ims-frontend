// src/pages/Equity.js
import { useState, useEffect, useCallback } from 'react';
import { getEquity, addEquity, updateEquity, deleteEquity } from '../services/api';
import { fetchAllStockPrices } from '../services/stockApi';
import Toast from '../components/Toast';

const fmt     = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
const EMPTY   = { stock_name: '', exchange: '', invested_date: '', price_per_share: '', quantity: '' };

function GainBadge({ invested, current }) {
  if (!current) return <span style={{ fontFamily: 'var(--num)', fontSize: 11, color: 'var(--muted-lt)' }}>—</span>;
  const gain    = current - invested;
  const gainPct = invested > 0 ? ((gain / invested) * 100).toFixed(2) : 0;
  const isUp    = gain >= 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontFamily: 'var(--num)', fontSize: 13, fontWeight: 500, color: isUp ? 'var(--green)' : 'var(--red)' }}>
        {fmt(current)}
      </span>
      <span style={{ fontFamily: 'var(--num)', fontSize: 10, color: isUp ? 'var(--green)' : 'var(--red)' }}>
        {isUp ? '▲' : '▼'} {Math.abs(gainPct)}%
      </span>
    </div>
  );
}

export default function Equity() {
  const [rows, setRows]           = useState([]);
  const [total, setTotal]         = useState(0);
  const [prices, setPrices]       = useState({});
  const [priceLoading, setPriceLoading] = useState(false);
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [editing, setEditing]     = useState(null);
  const [errors, setErrors]       = useState({});
  const [toast, setToast]         = useState(null);
  const [loading, setLoading]     = useState(true);

  const loadPrices = useCallback(async (equityRows) => {
    if (!equityRows.length) return;
    setPriceLoading(true);
    const data = await fetchAllStockPrices(equityRows);
    setPrices(data);
    setPriceLoading(false);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await getEquity();
      setRows(res.data.data);
      setTotal(res.data.totalInvested);
      loadPrices(res.data.data);
    } catch { showToast('Failed to load equity data', 'error'); }
    finally { setLoading(false); }
  }, [loadPrices]);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh prices every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => { if (rows.length) loadPrices(rows); }, 60000);
    return () => clearInterval(interval);
  }, [rows, loadPrices]);

  const showToast  = (message, type = 'success') => setToast({ message, type });
  const closeToast = () => setToast(null);
  const openAdd    = () => { setForm(EMPTY); setEditing(null); setErrors({}); setModal(true); };
  const openEdit   = (row) => { setForm({ stock_name: row.stock_name, exchange: row.exchange, invested_date: row.invested_date, price_per_share: row.price_per_share, quantity: row.quantity }); setEditing(row.id); setErrors({}); setModal(true); };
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
      if (editing) { await updateEquity(editing, form); showToast('Stock updated successfully!'); }
      else { await addEquity(form); showToast('Stock added successfully!'); }
      closeModal(); load();
    } catch (err) { showToast(err.response?.data?.message || 'Operation failed', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this stock entry?')) return;
    try { await deleteEquity(id); showToast('Stock deleted!'); load(); }
    catch { showToast('Failed to delete entry', 'error'); }
  };

  // Calculate current total portfolio value from live prices
  const currentTotal = rows.reduce((acc, r) => {
    const key   = `${r.stock_name}_${r.exchange}`;
    const price = prices[key]?.price;
    return acc + (price ? price * Number(r.quantity) : Number(r.total_amount));
  }, 0);

  const totalGain    = currentTotal - total;
  const totalGainPct = total > 0 ? ((totalGain / total) * 100).toFixed(2) : 0;
  const isUp         = totalGain >= 0;
  const totalAmt     = Number(form.price_per_share || 0) * Number(form.quantity || 0);

  if (loading) return <div className="loading-wrap"><div className="loading-text">LOADING...</div></div>;

  return (
    <div className="page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="page-header">
        <div className="page-greeting">Portfolio</div>
        <div className="page-title">Equity Investments</div>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid stats-grid-2" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Total Amount Invested</div>
          <div className="stat-value primary">{fmt(total)}</div>
          <div className="stat-sub">{rows.length} stock{rows.length !== 1 ? 's' : ''}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Current Value {priceLoading && <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--muted-lt)', marginLeft: 6 }}>UPDATING...</span>}</div>
          <div className="stat-value" style={{ color: isUp ? 'var(--green)' : 'var(--red)' }}>{fmt(currentTotal)}</div>
          <div className="stat-sub" style={{ color: isUp ? 'var(--green)' : 'var(--red)' }}>
            {isUp ? '▲' : '▼'} {fmt(Math.abs(totalGain))} ({Math.abs(totalGainPct)}%)
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title">Stock Holdings</div>
            <div className="section-sub">{rows.length} entr{rows.length !== 1 ? 'ies' : 'y'} · Prices refresh every 60s</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn btn-ghost" onClick={() => loadPrices(rows)} disabled={priceLoading} style={{ fontSize: 11 }}>
              {priceLoading ? 'Refreshing...' : '↻ Refresh Prices'}
            </button>
            <button className="btn btn-primary" onClick={openAdd}>+ Add</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Stock Name</th>
                <th>Exchange</th>
                <th>Invested Date</th>
                <th>Qty</th>
                <th>Buy Price</th>
                <th>Amount Invested</th>
                <th>Live Price</th>
                <th>Current Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr className="empty-row"><td colSpan={9}>No equity entries yet — click ADD to get started</td></tr>
              ) : rows.map(r => {
                const key        = `${r.stock_name}_${r.exchange}`;
                const priceData  = prices[key];
                const livePrice  = priceData?.price;
                const currentVal = livePrice ? livePrice * Number(r.quantity) : null;
                const isGain     = currentVal >= Number(r.total_amount);

                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500, color: '#111827' }}>{r.stock_name}</td>
                    <td><span className={`badge ${r.exchange === 'NSE' ? 'badge-green' : 'badge-amber'}`}>{r.exchange}</span></td>
                    <td className="td-mono">{fmtDate(r.invested_date)}</td>
                    <td className="td-mono">{r.quantity}</td>
                    <td className="td-mono">{fmt(r.price_per_share)}</td>
                    <td className="td-green">{fmt(r.total_amount)}</td>
                    <td>
                      {priceLoading && !livePrice ? (
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--muted-lt)' }}>loading...</span>
                      ) : livePrice ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span style={{ fontFamily: 'var(--num)', fontSize: 13, color: '#111827', fontWeight: 500 }}>{fmt(livePrice)}</span>
                          <span style={{ fontFamily: 'var(--num)', fontSize: 10, color: priceData.change >= 0 ? 'var(--green)' : 'var(--red)' }}>
                            {priceData.change >= 0 ? '▲' : '▼'} {Math.abs(priceData.changePercent).toFixed(2)}%
                          </span>
                        </div>
                      ) : (
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--muted-lt)' }}>unavailable</span>
                      )}
                    </td>
                    <td>
                      <GainBadge invested={Number(r.total_amount)} current={currentVal} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-edit" onClick={() => openEdit(r)}>Edit</button>
                        <button className="btn btn-danger" onClick={() => handleDelete(r.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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
              <input className={`form-input${errors.stock_name ? ' error' : ''}`} placeholder="e.g. RELIANCE" value={form.stock_name} onChange={e => setForm({ ...form, stock_name: e.target.value })} />
              {errors.stock_name && <div className="form-error">{errors.stock_name}</div>}
              <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>
                Use the ticker symbol (e.g. RELIANCE, TCS, INFY, HDFCBANK)
              </div>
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
              <span className="form-total-value">{fmt(totalAmt)}</span>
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
