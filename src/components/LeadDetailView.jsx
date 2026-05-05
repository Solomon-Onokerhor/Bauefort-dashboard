import React, { useState } from 'react';
import { ChevronLeft, MoreVertical, MessageCircle, Calendar, MessageSquare, Target, CheckCircle2, AlertTriangle, Phone, Globe } from 'lucide-react';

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

export function LeadDetailView({ lead, onBack }) {
  const [activeTab, setActiveTab] = useState('overview');
  
  if (!lead) return null;
  
  const score = lead.lead_score || 0;
  const lvl = lead.interest_level?.toLowerCase() || 'cold';

  return (
    <div className="lead-detail-view">
      <div className="ld-header">
        <button className="ld-back-btn" onClick={onBack}>
          <ChevronLeft size={20} /> Back to Pipeline
        </button>
        <button className="ld-more-btn"><MoreVertical size={20} /></button>
      </div>

      <div className="ld-profile-header">
        <div className="ld-avatar">
          {lead.client_name ? lead.client_name.substring(0, 2).toUpperCase() : 'AN'}
        </div>
        <div className="ld-profile-info">
          <h1 className="ld-name">{lead.client_name || 'Anonymous Lead'}</h1>
          <div className="ld-badges">
            <span className={`badge badge-${lvl}`}>{lead.interest_level || 'Cold'}</span>
            <span className="ld-channel"><ChannelIcon channel={lead.channel} size={14} /> {lead.channel}</span>
          </div>
        </div>
        <div className="ld-score-block">
          <div className="ld-score-value">{score}<span className="ld-score-max">/10</span></div>
          <div className="ld-score-label">Lead Score</div>
        </div>
      </div>

      <div className="ld-tabs">
        {['overview', 'preferences', 'ai summary', 'timeline'].map(tab => (
          <button 
            key={tab} 
            className={`ld-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="ld-content">
        {activeTab === 'overview' && (
          <div className="ld-overview-tab">
            <div className="ld-info-grid">
              <div className="ld-info-card">
                <span className="ld-info-label">Status</span>
                <span className="ld-info-value">
                  {lead.viewing_booked ? <span className="emerald">Viewing Booked</span> : 'Pending Action'}
                </span>
              </div>
              <div className="ld-info-card">
                <span className="ld-info-label">Budget Range</span>
                <span className="ld-info-value">
                  {(lead.budget_min || lead.budget_max) ? `${fmtCurrency(lead.budget_min)} – ${fmtCurrency(lead.budget_max)}` : 'Unknown'}
                </span>
              </div>
              <div className="ld-info-card">
                <span className="ld-info-label">Target Location</span>
                <span className="ld-info-value">{lead.preferred_location || 'Not specified'}</span>
              </div>
              <div className="ld-info-card">
                <span className="ld-info-label">Purpose</span>
                <span className="ld-info-value" style={{ textTransform: 'capitalize' }}>{lead.purpose || 'Not specified'}</span>
              </div>
            </div>
            
            <button className="ld-primary-btn">
              <Phone size={16} /> Contact Lead
            </button>
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="ld-prefs-tab">
            <div className="ld-card">
              <h3 className="ld-card-title"><Target size={16} /> Property Requirements</h3>
              <ul className="ld-pref-list">
                <li><CheckCircle2 size={16} className="emerald" /> Budget up to {fmtCurrency(lead.budget_max)}</li>
                <li><CheckCircle2 size={16} className="emerald" /> Prefers {lead.preferred_location || 'any location'}</li>
                <li><CheckCircle2 size={16} className="emerald" /> Buying for {lead.purpose || 'unknown'}</li>
                {lead.viewing_property && <li><CheckCircle2 size={16} className="emerald" /> Interested in {lead.viewing_property}</li>}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'ai summary' && (
          <div className="ld-ai-tab">
            <div className="ld-card ai-summary-card">
              <div className="ai-block-label"><MessageSquare size={14} /> Conversation Analysis</div>
              <p className="ld-ai-text">{lead.conversation_summary || 'No summary available for this lead.'}</p>
            </div>
            {lead.objections && (
              <div className="ld-card objection-card">
                <div className="objection-label"><AlertTriangle size={14} /> Identified Objections</div>
                <p className="ld-objection-text">{lead.objections}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="ld-timeline-tab">
            <div className="ld-timeline">
              <div className="ld-tl-item">
                <div className="ld-tl-icon"><MessageCircle size={14} /></div>
                <div className="ld-tl-content">
                  <div className="ld-tl-header">
                    <span className="ld-tl-title">Latest Message</span>
                    <span className="ld-tl-time">{lead.last_updated ? new Date(lead.last_updated).toLocaleString() : 'Recent'}</span>
                  </div>
                  <div className="ld-tl-bubble">"{lead.last_message || '—'}"</div>
                </div>
              </div>
              
              {lead.viewing_booked && (
                <div className="ld-tl-item">
                  <div className="ld-tl-icon emerald-bg"><Calendar size={14} /></div>
                  <div className="ld-tl-content">
                    <div className="ld-tl-header">
                      <span className="ld-tl-title">Viewing Scheduled</span>
                      <span className="ld-tl-time">{lead.viewing_datetime ? new Date(lead.viewing_datetime).toLocaleString() : 'TBD'}</span>
                    </div>
                    <div className="ld-tl-body">Property: {lead.viewing_property}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
