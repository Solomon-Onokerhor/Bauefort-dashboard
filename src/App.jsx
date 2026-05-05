import React, { useState } from 'react';
import { Home, RefreshCw, Zap } from 'lucide-react';
import { useLeadData } from './hooks/useLeadData';
import { OverviewDashboard } from './components/OverviewDashboard';
import { LeadsView } from './components/LeadsView';
import { ConversationsView } from './components/ConversationsView';
import { LeadDetailView } from './components/LeadDetailView';

export default function App() {
  const { data, loading, isDemoMode, lastRefreshed, countdown, refresh, newLeadCount, clearNewLeads, simulateNewLead } = useLeadData();
  const [currentView, setCurrentView] = useState('Overview'); // Overview, Leads, Conversations
  const [selectedLead, setSelectedLead] = useState(null);

  const handleNavClick = (view) => {
    setCurrentView(view);
    setSelectedLead(null);
    if (view === 'Leads') {
      clearNewLeads();
    }
  };

  const handleLeadSelect = (lead) => {
    setSelectedLead(lead);
  };

  if (loading && !data.length) return (
    <div className="loader-page">
      <div className="spinner" />
      <span>Loading intelligence…</span>
    </div>
  );

  return (
    <>
      {/* ── Top Nav ── */}
      <nav className="top-nav">
        <div className="nav-brand">
          <div className="nav-brand-icon"><Home size={14} /></div>
          Beaufort Properties
        </div>
        <div className="nav-links">
          {['Overview', 'Leads', 'Conversations'].map(view => (
            <button 
              key={view} 
              className={`nav-link ${currentView === view && !selectedLead ? 'active' : ''}`}
              onClick={() => handleNavClick(view)}
              style={{ position: 'relative' }}
            >
              {view}
              {view === 'Leads' && newLeadCount > 0 && (
                <span className="nav-badge">{newLeadCount}</span>
              )}
            </button>
          ))}
          <button className="nav-link">Settings</button>
        </div>
        <div className="nav-right">
          <div className="refresh-badge">
            <RefreshCw size={12} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            Auto-refresh: {countdown}s
          </div>
          <div className="avatar">BP</div>
        </div>
      </nav>

      <main className="main-content">
        {/* Demo banner */}
        {isDemoMode && (
          <div className="demo-banner">
            <div className="demo-banner-left">
              <Zap size={16} />
              <span><strong>Demo Mode</strong> — No live leads in n8n yet. Showing sample data. Dashboard polls every 60s.</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-check" onClick={simulateNewLead} style={{ background: 'var(--primary-container)', color: '#fff', border: 'none' }}>+ Simulate Lead</button>
              <button className="btn-check" onClick={refresh}>Check now</button>
            </div>
          </div>
        )}

        {/* Page header (only show when not viewing a specific lead) */}
        {!selectedLead && (
          <div className="page-header">
            <div>
              <h1 className="page-title">
                {currentView === 'Overview' ? 'Sales Intelligence' : currentView}
              </h1>
              <p className="page-subtitle">
                {currentView === 'Overview' ? 'Real-time lead pipeline for Beaufort Properties Ghana' : `Manage your ${currentView.toLowerCase()}`}
              </p>
            </div>
            <span className="last-updated">Last updated {lastRefreshed?.toLocaleTimeString()}</span>
          </div>
        )}

        {/* Dynamic Views */}
        {selectedLead ? (
          <LeadDetailView lead={selectedLead} onBack={() => setSelectedLead(null)} />
        ) : (
          <>
            {currentView === 'Overview' && <OverviewDashboard data={data} />}
            {currentView === 'Leads' && <LeadsView data={data} onLeadSelect={handleLeadSelect} />}
            {currentView === 'Conversations' && <ConversationsView data={data} onLeadSelect={handleLeadSelect} />}
          </>
        )}

      </main>

      {/* New Leads Toast */}
      {newLeadCount > 0 && (
        <div className="new-lead-toast" onClick={() => handleNavClick('Leads')}>
          <div className="toast-icon">✨</div>
          <div className="toast-content">
            <span className="toast-title">{newLeadCount} New {newLeadCount === 1 ? 'Lead' : 'Leads'}!</span>
            <span className="toast-desc">Click to view in pipeline</span>
          </div>
        </div>
      )}
    </>
  );
}
