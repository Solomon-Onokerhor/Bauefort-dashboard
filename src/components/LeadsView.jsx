import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, MessageCircle, Globe, Phone } from 'lucide-react';

const fmtCurrency = v => (v == null || isNaN(v)) ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);

const ChannelIcon = ({ channel, size = 14 }) => {
  switch (channel?.toLowerCase()) {
    case 'whatsapp': return <MessageCircle size={size} color="#25D366" />;
    case 'telegram': return <MessageCircle size={size} color="#0088cc" />;
    case 'webchat':  return <Globe size={size} color="#6c7a71" />;
    default:         return <Phone size={size} color="#6c7a71" />;
  }
};

const interestColor = lvl => ({ hot: '#ef4444', warm: '#f59e0b', cold: '#3b82f6' }[lvl?.toLowerCase()] || '#9ca3af');

const SortIcon = ({ col, cfg }) => cfg.key !== col ? null : cfg.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;

export function LeadsView({ data, onLeadSelect }) {
  const [sortConfig, setSortConfig] = useState({ key: 'lead_score', direction: 'desc' });

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      let av = a[sortConfig.key] ?? '', bv = b[sortConfig.key] ?? '';
      if (av < bv) return sortConfig.direction === 'asc' ? -1 : 1;
      if (av > bv) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const requestSort = k => setSortConfig(prev => ({ key: k, direction: prev.key === k && prev.direction === 'asc' ? 'desc' : 'asc' }));

  return (
    <div className="leads-view">
      <div className="section-heading">
        <h2 className="section-title">Lead Pipeline</h2>
      </div>
      <div className="table-card">
        <div className="table-container">
          <table className="leads-table">
            <thead>
              <tr>
                {[
                  { key: 'client_name', label: 'Name' },
                  { key: 'channel', label: 'Channel' },
                  { key: 'lead_score', label: 'Score' },
                  { key: 'interest_level', label: 'Interest' },
                  { key: 'purpose', label: 'Purpose' },
                  { key: 'preferred_location', label: 'Location' },
                  { key: 'budget_max', label: 'Budget' },
                  { key: 'viewing_booked', label: 'Viewing' },
                  { key: 'last_updated', label: 'Last Active' },
                ].map(col => (
                  <th key={col.key} onClick={() => requestSort(col.key)}>
                    <div className="th-inner">{col.label} <SortIcon col={col.key} cfg={sortConfig} /></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((lead, i) => (
                <tr key={lead.id || i} onClick={() => onLeadSelect(lead)} style={{ cursor: 'pointer' }}>
                  <td style={{ fontWeight: 500 }}>{lead.client_name || 'Anonymous'}</td>
                  <td>
                    <div className="td-icon">
                      <ChannelIcon channel={lead.channel} />
                      <span style={{ textTransform: 'capitalize' }}>{lead.channel || '—'}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, color: interestColor(lead.interest_level) }}>{lead.lead_score}</span>
                    <span style={{ color: 'var(--outline)', fontSize: '0.8rem' }}>/10</span>
                  </td>
                  <td>
                    <span className={`badge badge-${lead.interest_level?.toLowerCase() || 'cold'}`}>{lead.interest_level || 'Cold'}</span>
                  </td>
                  <td style={{ textTransform: 'capitalize', color: 'var(--on-surface-variant)' }}>{lead.purpose || '—'}</td>
                  <td style={{ color: 'var(--on-surface-variant)' }}>{lead.preferred_location || '—'}</td>
                  <td style={{ fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                    {(lead.budget_min || lead.budget_max) ? `${fmtCurrency(lead.budget_min)} – ${fmtCurrency(lead.budget_max)}` : '—'}
                  </td>
                  <td>
                    {lead.viewing_booked
                      ? <span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.8125rem' }}>✓ Booked</span>
                      : <span style={{ color: 'var(--outline)', fontSize: '0.8125rem' }}>Pending</span>}
                  </td>
                  <td style={{ color: 'var(--outline)', fontSize: '0.8125rem' }}>
                    {lead.last_updated ? new Date(lead.last_updated).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
              {!sorted.length && (
                <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--outline)', padding: '2rem' }}>No leads found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
