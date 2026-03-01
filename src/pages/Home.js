// src/pages/Home.js
import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getHomeSummary } from '../services/api';

const COLORS = ['#00c896', '#f5a623', '#50a0ff'];
const fmt = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#182220', border: '1px solid #1e2c28', borderRadius: 8, padding: '10px 14px' }}>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: payload[0].color, marginBottom: 4 }}>{payload[0].name}</div>
        <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, color: '#e8f0ee' }}>{fmt(payload[0].value)}</div>
      </div>
    );
  }
  return null;
};

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await getHomeSummary();
      setData(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ fontFamily: 'JetBrains Mono', color: 'var(--muted)', fontSize: 12, letterSpacing: '0.2em' }}>LOADING...</div>
    </div>
  );

  const pie = data?.pieChart || [];
  const hasData = pie.some(p => p.value > 0);

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-greeting">Welcome back</div>
        <div className="page-title">Hi, <span>Sairam</span> 👋</div>
      </div>

      {/* Total Banner */}
      <div className="stat-card" style={{ marginBottom: 28, background: 'linear-gradient(135deg, #182220 0%, #0e1f1c 100%)', borderColor: 'rgba(0,200,150,0.25)' }}>
        <div className="stat-label">Total Portfolio Value</div>
        <div style={{ fontFamily: 'Syne', fontSize: 38, fontWeight: 800, color: 'var(--green)', letterSpacing: '-1px', lineHeight: 1 }}>
          {fmt(data?.totalInvested)}
        </div>
        <div className="stat-sub">Across all investment categories</div>
      </div>

      {/* Breakdown Cards */}
      <div className="stats-grid stats-grid-3" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Equity</div>
          <div className="stat-value green">{fmt(data?.equity?.total)}</div>
          <div className="stat-sub">{data?.equity?.count} stock{data?.equity?.count !== 1 ? 's' : ''}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Mutual Funds</div>
          <div className="stat-value amber">{fmt(data?.mutualFunds?.total)}</div>
          <div className="stat-sub">{data?.mutualFunds?.count} fund{data?.mutualFunds?.count !== 1 ? 's' : ''}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Fixed Deposits</div>
          <div className="stat-value" style={{ color: '#50a0ff' }}>{fmt(data?.fixedDeposits?.total)}</div>
          <div className="stat-sub">{data?.fixedDeposits?.count} deposit{data?.fixedDeposits?.count !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {/* Count Cards */}
      <div className="stats-grid stats-grid-3" style={{ marginBottom: 28 }}>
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
            <div className="section-sub">Portfolio allocation by category</div>
          </div>
        </div>
        <div className="chart-wrap">
          {hasData ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pie} cx="50%" cy="50%" innerRadius={80} outerRadius={130}
                  paddingAngle={3} dataKey="value" stroke="none">
                  {pie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(val) => <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--muted)' }}>{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 0', fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--muted)', letterSpacing: '0.1em' }}>
              NO DATA YET — ADD INVESTMENTS TO SEE YOUR PORTFOLIO
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
