import React, { useMemo } from 'react';
import { MessageCircle, Globe, Phone, Calendar, MessageSquare, AlertTriangle } from 'lucide-react';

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

export function ConversationsView({ data, onLeadSelect }) {
  const hotFirst = useMemo(() => [...data].sort((a, b) => (b.lead_score || 0) - (a.lead_score || 0)), [data]);

  return (
    <div className="conversations-view">
      <div className="section-heading">
        <h2 className="section-title">Conversation Intelligence</h2>
        <p className="section-sub">AI-generated summaries from every lead conversation</p>
      </div>
      <div className="conv-grid">
        {hotFirst.map((lead, i) => {
          const lvl = lead.interest_level?.toLowerCase() || 'cold';
          const score = lead.lead_score || 0;
          return (
            <div key={lead.id || i} className="conv-card" onClick={() => onLeadSelect(lead)} style={{ cursor: 'pointer' }}>
              <div className="conv-card-header">
                <div className="conv-name-col">
                  <span className="conv-name">
                    <ChannelIcon channel={lead.channel} size={15} />
                    {lead.client_name || 'Anonymous'}
                  </span>
                  <span className="conv-channel-label">
                    via {lead.channel || 'unknown'} · Score:
                    <div className="score-track" style={{ width: 48, display: 'inline-block', verticalAlign: 'middle', marginLeft: 4 }}>
                      <div className="score-fill" style={{ width: `${score * 10}%`, background: interestColor(lead.interest_level) }} />
                    </div>
                    {score}/10
                  </span>
                </div>
                <div className="conv-badges">
                  <span className={`badge badge-${lvl}`}>{lead.interest_level || 'Cold'}</span>
                  {lead.viewing_booked
                    ? <span className="badge badge-booked">✓ Booked</span>
                    : <span className="badge badge-pending">Not Yet</span>}
                </div>
              </div>

              <div className="conv-card-body">
                <div className="meta-grid">
                  <div className="meta-item">
                    <span className="meta-label">Property</span>
                    <span className="meta-value">{lead.viewing_property || '—'}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Location</span>
                    <span className="meta-value">{lead.preferred_location || '—'}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Budget</span>
                    <span className="meta-value" style={{ fontSize: '0.75rem' }}>
                      {(lead.budget_min || lead.budget_max) ? `${fmtCurrency(lead.budget_min)} – ${fmtCurrency(lead.budget_max)}` : '—'}
                    </span>
                  </div>
                </div>

                <div className="ai-block">
                  <div className="ai-block-label"><MessageSquare size={11} /> AI Summary</div>
                  <p className="ai-block-text">{lead.conversation_summary || 'No summary available.'}</p>
                </div>

                {lead.objections?.trim() && (
                  <div className="objection-block">
                    <div className="objection-label"><AlertTriangle size={11} /> Objections Raised</div>
                    <p className="objection-text">{lead.objections}</p>
                  </div>
                )}

                <div className="chat-bubble">
                  <MessageCircle size={13} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span>"{lead.last_message || 'No messages recorded.'}"</span>
                </div>
              </div>

              {lead.viewing_booked && (
                <div className="viewing-banner">
                  <Calendar size={14} />
                  {lead.viewing_datetime ? new Date(lead.viewing_datetime).toLocaleString() : 'TBD'} · {lead.viewing_property || 'TBD'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
