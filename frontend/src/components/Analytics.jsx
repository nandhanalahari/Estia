import { useState } from 'react';
import { Search, MapPin, Building, Activity, DollarSign, Info } from 'lucide-react';

export default function Analytics({ geoStats }) {
  const [zipInput, setZipInput] = useState('');
  const [searchedData, setSearchedData] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [fallbackZip, setFallbackZip] = useState('');

  const handleSearch = async () => {
    if (!zipInput.trim()) return;
    
    setHasSearched(true);
    const inputZip = zipInput.trim();
    setIsFallback(false);
    
    // Check local geoStats for immediate hit
    if (geoStats?.zip_stats && geoStats.zip_stats[inputZip]) {
      setSearchedData(geoStats.zip_stats[inputZip]);
      return;
    }
    
    // Fetch from backend for fallback matching
    try {
      const res = await fetch(`/api/analytics/zip/${inputZip}`);
      if (res.ok) {
        const data = await res.json();
        setSearchedData(data.stats || null);
        if (data.is_fallback) {
          setIsFallback(true);
          setFallbackZip(data.zip_code);
        }
      } else {
        setSearchedData(null);
      }
    } catch (e) {
      console.error(e);
      setSearchedData(null);
    }
  };

  const fmt = (n) => '$' + Math.round(n).toLocaleString();

  return (
    <div className="fade-in-up" style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: 12 }}>Market Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
          Search aggregated data directly from the verified Kaggle USA Real Estate dataset.
        </p>
      </div>

      <div className="glass-card" style={{ padding: '32px', marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label className="input-label">Enter ZIP Code</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input-field"
                type="text"
                value={zipInput}
                onChange={(e) => setZipInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="e.g. 77001"
                style={{ paddingLeft: '44px', height: '54px', fontSize: '16px' }}
              />
              <Search style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} size={20} />
            </div>
          </div>
          <button
            className="btn-primary"
            onClick={handleSearch}
            style={{ height: '54px', padding: '0 32px' }}
          >
            Analyze Region
          </button>
        </div>
      </div>

      <div style={{ marginTop: '-12px', marginBottom: '32px', padding: '0 8px' }}>
        <p style={{ color: '#10b981', fontSize: '13px', margin: 0 }}>
          <span style={{ fontWeight: 600, color: '#34d399' }}>Nationwide Coverage Active:</span> 
          {' '}The Kaggle + HuggingFace data amalgam now supports real estate analysis across 47 individual states with over 1 Million verified listings.
        </p>
      </div>

      {hasSearched && !searchedData && (
        <div style={{ padding: '40px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dashed var(--border-subtle)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '16px' }}>No records found for ZIP code {zipInput}.</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: 8 }}>This could mean the region lacks sufficient listings in the dataset.</div>
        </div>
      )}

      {searchedData && (
        <div className="fade-in-up">
          {isFallback && (
            <div style={{ padding: '16px', marginBottom: '24px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', gap: '12px', color: '#34d399' }}>
               <Info size={20} style={{ minWidth: 20 }} />
               <span style={{ fontSize: '14px', fontWeight: 500, lineHeight: 1.5 }}>
                 No records found for <strong>{zipInput.trim()}</strong>. Displaying market trends and data for the closest available ZIP Code (<strong>{fallbackZip}</strong>).
               </span>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 24 }}>
            
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-primary)', borderRadius: '10px' }}>
                  <DollarSign size={20} />
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Avg Market Price</div>
              </div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {fmt(searchedData.avg_price)}
              </div>
              <div style={{ marginTop: 8, fontSize: '13px', color: 'var(--text-secondary)' }}>
                Median: {fmt(searchedData.median_price)}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: '10px', background: 'rgba(6,182,212,0.1)', color: 'var(--accent-cyan)', borderRadius: '10px' }}>
                  <MapPin size={20} />
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Price per SqFt</div>
              </div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                ${Math.round(searchedData.avg_price_sqft)}
              </div>
              <div style={{ marginTop: 8, fontSize: '13px', color: 'var(--text-secondary)' }}>
                Avg Size: {Math.round(searchedData.avg_size)} sqft
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: '10px', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-amber)', borderRadius: '10px' }}>
                  <Activity size={20} />
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Market Activity</div>
              </div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {searchedData.count}
              </div>
              <div style={{ marginTop: 8, fontSize: '13px', color: 'var(--text-secondary)' }}>
                Verified listings
              </div>
            </div>

          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: 20 }}>Typical Property Profile</h3>
            <div style={{ display: 'flex', gap: 40 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Building size={24} color="var(--text-muted)" />
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Bedrooms</div>
                  <div style={{ fontSize: '20px', fontWeight: 700 }}>{searchedData.avg_bed.toFixed(1)}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Building size={24} color="var(--text-muted)" />
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Bathrooms</div>
                  <div style={{ fontSize: '20px', fontWeight: 700 }}>{searchedData.avg_bath.toFixed(1)}</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
