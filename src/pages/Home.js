// src/pages/Home.js
import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getHomeSummary, getSIP, getEquity } from '../services/api';
import { fetchAllStockPrices } from '../services/stockApi';

const COLORS = ['#1a56db', '#d97706', '#059669'];
const fmt = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const calcSIPInvested = (sipRows) => {
  const today = new Date();
  let total = 0;
  sipRows.forEach(sip => {
    const start = new Date(sip.sip_date);
    if (start > today) return;
    const amount = Number(sip.sip_amount);
    let installments = 0;
    if (sip.frequency === 'Monthly') {
      const months = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
      installments = Math.floor(months) + 1;
    } else if (sip.frequency === 'Quarterly') {
      const months = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
      installments = Math.floor(months / 3) + 1;
    } else if (sip.frequency === 'Yearly') {
      installments = Math.floor(today.getFullYear() - start.getFullYear()) + 1;
    }
    total += amount * Math.max(installments, 1);
  });
  return total;
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#fff', border: '1px solid #e8ecf0', borderRadius: 8, padding: '10px 14px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 10, color: payload[0].color, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{payload[0].name}</div>
        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 16, fontWeight: 500, color: '#111827' }}>{fmt(payload[0].value)}</div>
      </div>
    );
  }
  return null;
};

export default function Home({ userName }) {
  const [data, setData]               = useState(null);
  const [sipRows, setSipRows]         = useState([]);
  const [equityRows, setEquityRows]   = useState([]);
  const [prices, setPrices]           = useState({});
  const [priceLoading, setPriceLoading] = useState(false);
  const [loading, setLoading]         = useState(true);

  const load = async () => {
    try {
      const [sumRes, sipRes, eqRes] = await Promise.all([getHomeSummary(), getSIP(), getEquity()]);
      setData(sumRes.data.data);
      setSipRows(sipRes.data.data);
      setEquityRows(eqRes.data.data);
      // Fetch live prices for equity
      if (eqRes.data.data.length) {
        setPriceLoading(true);
        const priceData = await fetchAllStockPrices(eqRes.data.data);
        setPrices(priceData);
        setPriceLoading(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="loading-wrap"><div className="loading-text">LOADING...</div></div>;

  const sipInvested     = calcSIPInvested(sipRows);
  const lumpsumInvested = data?.mutualFunds?.lumpsumTotal || 0;
  const mfTotal         = sipInvested + lumpsumInvested;
  const equityInvested  = data?.equity?.total || 0;
  const fdTotal         = data?.fixedDeposits?.total || 0;
  const grandTotal      = equityInvested + mfTotal + fdTotal;

  // Calculate current equity value from live prices
  const equityCurrent = equityRows.reduce((acc, r) => {
    const key   = `${r.stock_name}_${r.exchange}`;
    const price = prices[key]?.price;
    return acc + (price ? price * Number(r.quantity) : Number(r.total_amount));
  }, 0);
  const equityGain    = equityCurrent - equityInvested;
  const equityGainPct = equityInvested > 0 ? ((equityGain / equityInvested) * 100).toFixed(2) : 0;
  const equityIsUp    = equityGain >= 0;

  const pieData = [
    { name: 'Equity',         value: equityCurrent || equityInvested },
    { name: 'Mutual Funds',   value: mfTotal },
    { name: 'Fixed Deposits', value: fdTotal },
  ];
  const hasData = pieData.some(p => p.value > 0);

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-greeting">Welcome back</div>
        <div className="page-title">Hi, {userName || 'there'} 👋</div>
      </div>

      {/* Total Banner */}
      <div className="stat-card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, #1a56db 0%, #1e40af 100%)', borderColor: 'transparent' }}>
        <div className="stat-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Total Portfolio Value</div>
        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 36, fontWeight: 500, color: '#fff', letterSpacing: '-1px', lineHeight: 1 }}>
          {fmt(grandTotal)}
        </div>
        <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 6 }}>Across all investment categories</div>
      </div>

      {/* Breakdown Cards */}
      <div className="stats-grid stats-grid-3" style={{ marginBottom: 24 }}>

        {/* Equity Card — shows both invested and current value */}
        <div className="stat-card">
          <div className="stat-label">Equity</div>
          <div className="stat-value primary">{fmt(equityInvested)}</div>
          <div className="stat-sub">Invested · {data?.equity?.count} stock{data?.equity?.count !== 1 ? 's' : ''}</div>
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
              Current Value {priceLoading && <span style={{ color: 'var(--muted-lt)' }}>· updating</span>}
            </div>
            <div style={{ fontFamily: 'var(--num)', fontSize: 18, fontWeight: 500, color: equityIsUp ? 'var(--green)' : 'var(--red)', letterSpacing: '-0.3px' }}>
              {fmt(equityCurrent)}
            </div>
            <div style={{ fontFamily: 'var(--num)', fontSize: 11, color: equityIsUp ? 'var(--green)' : 'var(--red)', marginTop: 3 }}>
              {equityIsUp ? '▲' : '▼'} {fmt(Math.abs(equityGain))} ({Math.abs(equityGainPct)}%)
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Mutual Funds</div>
          <div className="stat-value amber">{fmt(mfTotal)}</div>
          <div className="stat-sub">{data?.mutualFunds?.count} fund{data?.mutualFunds?.count !== 1 ? 's' : ''} · SIP {fmt(sipInvested)} invested</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Fixed Deposits</div>
          <div className="stat-value green">{fmt(fdTotal)}</div>
          <div className="stat-sub">{data?.fixedDeposits?.count} deposit{data?.fixedDeposits?.count !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {/* Count Cards */}
      <div className="stats-grid stats-grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Stocks Purchased</div>
          <div className="stat-value">{data?.equity?.count || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Mutual Funds</div>
          <div className="stat-value">{data?.mutualFunds?.count || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Fixed Deposits</div>
          <div className="stat-value">{data?.fixedDeposits?.count || 0}</div>
        </div>
      </div>

      {/* Holdings Pie Chart */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title">Holdings Overview</div>
            <div className="section-sub">Portfolio allocation · Equity reflects current market value · SIP reflects installments paid till today</div>
          </div>
        </div>
        <div className="chart-wrap">
          {hasData ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={130} paddingAngle={3} dataKey="value" stroke="none">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(val) => <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#6b7280' }}>{val}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 0', fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#9ca3af', letterSpacing: '0.1em' }}>
              NO DATA YET — ADD INVESTMENTS TO SEE YOUR PORTFOLIO
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
