import { useState } from 'react';
import { predictPrice } from '../api';

export default function Dashboard({ onPrediction }) {
  const [form, setForm] = useState({
    bed: 3,
    bath: 2,
    house_size: 1800,
    acre_lot: 0.25,
    city: '',
    state: '',
    zip_code: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await predictPrice(form);
      setResult(data);
      onPrediction?.(data);
    } catch (err) {
      setError('Failed to get prediction. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const fmt = (n) => '$' + Math.round(n).toLocaleString();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Prediction Form */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{
          fontSize: '16px',
          fontWeight: 700,
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          Prediction Model
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label className="input-label">Bedrooms</label>
            <input
              className="input-field"
              type="number"
              min="1"
              max="15"
              value={form.bed}
              onChange={(e) => handleChange('bed', parseInt(e.target.value) || 1)}
            />
          </div>
          <div>
            <label className="input-label">Bathrooms</label>
            <input
              className="input-field"
              type="number"
              min="1"
              max="15"
              value={form.bath}
              onChange={(e) => handleChange('bath', parseInt(e.target.value) || 1)}
            />
          </div>
          <div>
            <label className="input-label">Size (sqft)</label>
            <input
              className="input-field"
              type="number"
              min="100"
              value={form.house_size}
              onChange={(e) => handleChange('house_size', parseFloat(e.target.value) || 100)}
            />
          </div>
          <div>
            <label className="input-label">Lot (acres)</label>
            <input
              className="input-field"
              type="number"
              min="0"
              step="0.01"
              value={form.acre_lot}
              onChange={(e) => handleChange('acre_lot', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="input-label">City</label>
            <input
              className="input-field"
              type="text"
              placeholder="e.g. Houston"
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
            />
          </div>
          <div>
            <label className="input-label">State</label>
            <input
              className="input-field"
              type="text"
              placeholder="e.g. Texas"
              value={form.state}
              onChange={(e) => handleChange('state', e.target.value)}
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label className="input-label">ZIP Code</label>
            <input
              className="input-field"
              type="text"
              placeholder="e.g. 77001"
              value={form.zip_code}
              onChange={(e) => handleChange('zip_code', e.target.value)}
            />
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={handlePredict}
          disabled={loading}
          style={{
            width: '100%',
            marginTop: 18,
            padding: '12px',
            fontSize: '15px',
            opacity: loading ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {loading ? (
            <>
              <div className="spinner" />
              Predicting...
            </>
          ) : (
            'Predict Price'
          )}
        </button>

        {error && (
          <div style={{
            marginTop: 12,
            padding: '10px 14px',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: '8px',
            color: '#fb7185',
            fontSize: '13px',
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="glass-card fade-in-up" style={{ padding: '24px' }}>
          <h3 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            Prediction Results
          </h3>

          {/* Predicted Price */}
          <div style={{
            textAlign: 'center',
            padding: '20px',
            marginBottom: 18,
            background: 'rgba(16, 185, 129, 0.08)',
            borderRadius: '12px',
            border: '1px solid rgba(16, 185, 129, 0.15)',
          }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
              Predicted Value
            </div>
            <div className="gradient-text" style={{ fontSize: '32px', fontWeight: 800, lineHeight: 1.1 }}>
              {fmt(result.predicted_price)}
            </div>
          </div>

          {/* Metrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{
              padding: '14px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 4 }}>Monthly Payment</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                {fmt(result.monthly_payment?.monthly || 0)}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2 }}>30yr fixed</div>
            </div>
            <div style={{
              padding: '14px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 4 }}>Mortgage Rate</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-amber)' }}>
                {result.mortgage_rate?.rate_30yr || '--'}%
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2 }}>30yr fixed</div>
            </div>
          </div>

          {/* ZIP Context */}
          {result.zip_context?.fair_value && (
            <div style={{
              marginTop: 14,
              padding: '14px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 8 }}>Fair Value Analysis</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className={`badge badge-${result.zip_context.fair_value.label}`}>
                  {result.zip_context.fair_value.label}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {result.zip_context.fair_value.percentage} {result.zip_context.fair_value.label === 'undervalued' ? 'below market' : result.zip_context.fair_value.label === 'overpriced' ? 'above market' : 'at market'}
                </span>
              </div>
              {result.zip_context.zip_avg_price && (
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 8 }}>
                  ZIP avg: {fmt(result.zip_context.zip_avg_price)} • Median: {fmt(result.zip_context.zip_median_price)} • {result.zip_context.zip_listing_count} listings
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
