import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Users, Calendar, TrendingUp, Star } from 'lucide-react';

const fmtCurrency = v => (v == null || isNaN(v)) ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);

export function OverviewDashboard({ data }) {
  const total = data.length;
  const booked = data.filter(d => d.viewing_booked).length;
  const conversion = total ? ((booked / total) * 100).toFixed(1) : '0.0';
  const avgScore = total ? (data.reduce((a, d) => a + (d.lead_score || 0), 0) / total).toFixed(1) : '0.0';
  const totalPipe = data.reduce((a, d) => a + (d.budget_max || 0), 0);
  const qualPipe = data.filter(d => d.viewing_booked).reduce((a, d) => a + (d.budget_max || 0), 0);

  const channelData = useMemo(() => {
    const c = {};
    data.forEach(d => { const k = d.channel || 'other'; c[k] = (c[k] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [data]);

  const interestData = useMemo(() => {
    const c = {};
    data.forEach(d => { const k = d.interest_level || 'unknown'; c[k] = (c[k] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [data]);

  const DONUT_COLORS = { hot: '#ef4444', warm: '#f59e0b', cold: '#3b82f6', unknown: '#9ca3af' };

  return (
    <div className="overview-view">
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total Leads</span>
            <Users size={18} className="kpi-icon" />
          </div>
          <span className="kpi-value">{total}</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Viewings Booked</span>
            <Calendar size={18} className="kpi-icon" />
          </div>
          <span className="kpi-value emerald">{booked}</span>
        </div>
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Conversion Rate</span>
            <TrendingUp size={18} className="kpi-icon" />
          </div>
          <span className="kpi-value">{conversion}%</span>
          <div className="kpi-footer">
            <span className="trend-chip">↑ {booked} booked</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Avg Lead Score</span>
            <Star size={18} className="kpi-icon" />
          </div>
          <span className="kpi-value">{avgScore}<span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--outline)' }}>/10</span></span>
          <div className="kpi-footer">
            <div className="score-bar-track">
              <div className="score-bar-fill" style={{ width: `${(avgScore / 10) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="pipeline-card">
        <div className="pipeline-half">
          <span className="pipeline-label">Total Pipeline</span>
          <span className="pipeline-value">{fmtCurrency(totalPipe)}</span>
        </div>
        <div className="pipeline-divider" />
        <div className="pipeline-half">
          <span className="pipeline-label emerald">Qualified Pipeline</span>
          <span className="pipeline-value emerald">{fmtCurrency(qualPipe)}</span>
          <span className="pipeline-sub">From {booked} booked viewings</span>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <span className="chart-title">Leads by Channel</span>
          <div style={{ height: 260, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--outline-variant)" />
                <XAxis type="number" tick={{ fill: '#6c7a71', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#6c7a71', fontSize: 12 }} axisLine={false} tickLine={false} width={72} />
                <RechartsTip cursor={{ fill: 'var(--surface-low)' }} contentStyle={{ background: '#fff', border: '1px solid var(--outline-variant)', borderRadius: 6, fontSize: 13 }} />
                <Bar dataKey="value" fill="var(--primary-container)" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="chart-card">
          <span className="chart-title">Interest Level</span>
          <div style={{ height: 260, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={interestData} cx="50%" cy="42%" innerRadius={64} outerRadius={94} paddingAngle={4} dataKey="value">
                  {interestData.map((e, i) => <Cell key={i} fill={DONUT_COLORS[e.name?.toLowerCase()] || DONUT_COLORS.unknown} />)}
                </Pie>
                <RechartsTip contentStyle={{ background: '#fff', border: '1px solid var(--outline-variant)', borderRadius: 6, fontSize: 13 }} />
                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
