import { useState, useEffect, useMemo } from 'react';

const API_URL = 'https://asemoo.app.n8n.cloud/webhook/beaufort-data';
const REFRESH_INTERVAL = 60;

const mockData = [
  {
    id: 'l_001', client_name: 'Kwame Mensah', channel: 'whatsapp', lead_score: 9,
    interest_level: 'hot', viewing_booked: true,
    viewing_datetime: new Date(Date.now() + 86400000).toISOString(),
    viewing_property: 'Cantonments Luxury Apt', budget_min: 250000, budget_max: 350000,
    purpose: 'investment', preferred_location: 'Cantonments',
    last_updated: new Date(Date.now() - 3600000).toISOString(),
    conversation_summary: 'Expat investor looking for high-yield property. Highly motivated to close before end of Q3. Pre-approved finance in place.',
    objections: '', last_message: 'Yes, tomorrow at 10 AM works perfectly. See you then!'
  },
  {
    id: 'l_002', client_name: 'Ama Osei', channel: 'webchat', lead_score: 7,
    interest_level: 'warm', viewing_booked: false,
    viewing_datetime: null, viewing_property: null,
    budget_min: 150000, budget_max: 200000,
    purpose: 'own use', preferred_location: 'East Legon',
    last_updated: new Date(Date.now() - 86400000).toISOString(),
    conversation_summary: 'Looking for a 3-bedroom family home with a spacious compound. Still comparing options with other agencies before deciding.',
    objections: 'Concerned about the distance to international schools.',
    last_message: 'I need to discuss the budget with my husband first.'
  },
  {
    id: 'l_003', client_name: 'John Doe', channel: 'telegram', lead_score: 4,
    interest_level: 'cold', viewing_booked: false,
    viewing_datetime: null, viewing_property: null,
    budget_min: 80000, budget_max: 120000,
    purpose: 'investment', preferred_location: 'Oyarifa',
    last_updated: new Date(Date.now() - 259200000).toISOString(),
    conversation_summary: 'Inquiring about off-plan properties for buy-to-let. Budget is strict and timeline is flexible.',
    objections: 'Pricing seems higher than expected for the area.',
    last_message: 'Can you send the brochure to my email?'
  }
];

export function useLeadData() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);
  const [newLeadCount, setNewLeadCount] = useState(0);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      let newData = [];
      let isDemo = false;
      
      if (!text?.trim()) {
        newData = mockData;
        isDemo = true;
      } else {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : [];
        const processed = arr.map((d, i) => ({ id: `l_${i}`, ...d }));
        newData = processed.length ? processed : mockData;
        isDemo = arr.length === 0;
      }

      // Check for new leads (only if we already had data and we are not in demo mode fallback loop)
      setData(prevData => {
        if (prevData.length > 0 && newData.length > prevData.length) {
          setNewLeadCount(count => count + (newData.length - prevData.length));
        }
        return newData;
      });
      
      setIsDemoMode(isDemo);
      setLastRefreshed(new Date());
      setCountdown(REFRESH_INTERVAL);
    } catch {
      setData(mockData);
      setIsDemoMode(true);
      setLastRefreshed(new Date());
      setCountdown(REFRESH_INTERVAL);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (loading) return;
    const t = setInterval(() => {
      setCountdown(p => {
        if (p <= 1) {
          fetchData();
          return REFRESH_INTERVAL;
        }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [loading]);

  const clearNewLeads = () => setNewLeadCount(0);

  const simulateNewLead = () => {
    setData(prev => {
      const newLead = {
        id: `l_sim_${Date.now()}`,
        client_name: 'Simulated Lead',
        channel: 'whatsapp',
        lead_score: 8,
        interest_level: 'hot',
        viewing_booked: false,
        purpose: 'investment',
        preferred_location: 'Airport Residential',
        budget_max: 500000,
        last_updated: new Date().toISOString(),
        conversation_summary: 'Simulated new lead via WhatsApp. Very interested in luxury apartments.',
        last_message: 'Hi, I saw your properties.'
      };
      setNewLeadCount(c => c + 1);
      return [newLead, ...prev];
    });
  };

  return { data, loading, isDemoMode, lastRefreshed, countdown, refresh: fetchData, newLeadCount, clearNewLeads, simulateNewLead };
}
