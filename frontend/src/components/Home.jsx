import { ArrowRight, Activity, TrendingUp, ShieldCheck, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home({ geoStats, loading }) {
  const navigate = useNavigate();

  return (
    <div className="fade-in-up" style={{ padding: '60px 40px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Hero Section */}
      <div style={{ textAlign: 'center', marginBottom: 80, marginTop: 40 }}>
        <h1 style={{ fontSize: '56px', fontWeight: 900, lineHeight: 1.1, marginBottom: 24, letterSpacing: '-0.02em' }}>
          Real Estate Intelligence,<br />
          <span className="gradient-text">Powered by AI</span>
        </h1>
        <p style={{ fontSize: '18px', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 40px', lineHeight: 1.6 }}>
          Estia processes over 1.6 million records to predict property prices, calculate fair values, and visualize dynamic market trends across the United States.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button
            className="btn-primary"
            onClick={() => navigate('/calculator')}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', fontSize: '16px' }}
          >
            Predict Pricing
            <ArrowRight size={18} />
          </button>
          <button
            onClick={() => navigate('/ask')}
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              padding: '14px 28px',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
          >
            Ask Estia AI
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 24,
        marginBottom: 80,
      }}>
        {[
          { icon: Activity, value: loading ? '...' : geoStats?.zip_count?.toLocaleString(), label: 'Monitored ZIP Codes', color: 'var(--accent-primary)' },
          { icon: Search, value: '1,599,764', label: 'Verified Listings Processed', color: 'var(--accent-cyan)' },
          { icon: TrendingUp, value: 'XGBoost', label: 'Machine Learning Engine', color: 'var(--accent-amber)' },
          { icon: ShieldCheck, value: '$160K MAE', label: 'Model Accuracy Buffer', color: 'var(--accent-rose)' },
        ].map((stat, i) => (
          <div key={i} className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{stat.value}</div>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Features Showcase */}
      <div className="glass-card" style={{ padding: '60px', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', background: 'var(--accent-primary)', filter: 'blur(200px)', opacity: 0.1, borderRadius: '50%' }} />
        
        <div style={{ maxWidth: '600px', position: 'relative', zIndex: 10 }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, marginBottom: 16 }}>Geographic Market Intelligence</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px', lineHeight: 1.6, marginBottom: 32 }}>
            Switch to the Map Explorer to view price density, identify undervalued ZIP codes, and isolate overpriced regions using our automated fair value engine.
          </p>
          <button
            className="btn-primary"
            onClick={() => navigate('/map')}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            Open Map Explorer
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

    </div>
  );
}
