import { useState, useEffect } from 'react';
import axios from 'axios';
import { Landmark, Activity, CalendarDays, RefreshCw } from 'lucide-react';

export default function MortgageRates() {
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/mortgage-rate');
      setRates(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  return (
    <div className="fade-in-up" style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 700, margin: '0 0 8px 0', color: '#f1f5f9' }}>Live Mortgage Rates</h1>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '15px' }}>Real-time national average mortgage rates powered by API Ninjas.</p>
        </div>
        <button 
          onClick={fetchRates}
          disabled={loading}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
            color: '#f1f5f9', padding: '10px 16px', borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s', opacity: loading ? 0.7 : 1
          }}
          onMouseOver={e => e.currentTarget.style.borderColor = '#10b981'}
          onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
        >
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          {loading ? "Refreshing..." : "Refresh Pulse"}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        
        {/* 30 Year Fixed */}
        <div style={{ background: 'var(--bg-card)', padding: '30px', borderRadius: '16px', border: '1px solid var(--border-subtle)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #10b981, #059669)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '10px', borderRadius: '8px' }}>
              <Landmark size={24} color="#10b981" />
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#94a3b8' }}>30-Year Fixed</div>
          </div>
          <div style={{ fontSize: '48px', fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>
            {loading ? '--' : `${rates?.rate_30yr}%`}
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            The standard benchmark. Ideal for long-term predictability and lower monthly payments.
          </p>
        </div>

        {/* 15 Year Fixed */}
        <div style={{ background: 'var(--bg-card)', padding: '30px', borderRadius: '16px', border: '1px solid var(--border-subtle)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #3b82f6, #2563eb)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '10px', borderRadius: '8px' }}>
              <CalendarDays size={24} color="#3b82f6" />
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#94a3b8' }}>15-Year Fixed</div>
          </div>
          <div style={{ fontSize: '48px', fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>
            {loading ? '--' : `${rates?.rate_15yr}%`}
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            Accelerated payoff. Build equity faster with substantially less lifetime interest paid.
          </p>
        </div>

        {/* 5/1 ARM */}
        <div style={{ background: 'var(--bg-card)', padding: '30px', borderRadius: '16px', border: '1px solid var(--border-subtle)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #f59e0b, #d97706)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '10px', borderRadius: '8px' }}>
              <Activity size={24} color="#f59e0b" />
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#94a3b8' }}>5/1 ARM</div>
          </div>
          <div style={{ fontSize: '48px', fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>
            {loading ? '--' : `${rates?.rate_arm5}%`}
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
            Adjustable-Rate Mortgage. Lower initial rate fixed for 5 years, then adjusts annually.
          </p>
        </div>

      </div>
    </div>
  );
}
