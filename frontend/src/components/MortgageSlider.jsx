import { useState, useEffect } from 'react';

export default function MortgageSlider({ price, onPaymentChange }) {
  const [rate, setRate] = useState(6.5);
  const [downPct, setDownPct] = useState(20);
  const [termYears, setTermYears] = useState(30);

  const homePrice = price || 350000;

  const calcPayment = () => {
    const downPayment = homePrice * (downPct / 100);
    const loanAmount = homePrice - downPayment;
    if (rate <= 0 || loanAmount <= 0) return { monthly: 0, loanAmount, downPayment, totalCost: homePrice, totalInterest: 0 };

    const r = rate / 100 / 12;
    const n = termYears * 12;
    const monthly = loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalCost = monthly * n + downPayment;
    const totalInterest = totalCost - homePrice;

    return {
      monthly: Math.round(monthly),
      loanAmount: Math.round(loanAmount),
      downPayment: Math.round(downPayment),
      totalCost: Math.round(totalCost),
      totalInterest: Math.round(totalInterest),
    };
  };

  const payment = calcPayment();

  useEffect(() => {
    onPaymentChange?.(payment);
  }, [rate, downPct, termYears, homePrice]);

  const fmt = (n) => '$' + n.toLocaleString();

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: 700,
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        Mortgage Simulator
      </h3>

      {/* Monthly Payment Hero */}
      <div style={{
        textAlign: 'center',
        padding: '20px',
        marginBottom: 20,
        background: 'rgba(16, 185, 129, 0.08)',
        borderRadius: '12px',
        border: '1px solid rgba(16, 185, 129, 0.15)',
      }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
          Monthly Payment
        </div>
        <div className="gradient-text" style={{ fontSize: '36px', fontWeight: 800, lineHeight: 1.1 }}>
          {fmt(payment.monthly)}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 4 }}>
          /month for {termYears} years
        </div>
      </div>

      {/* Sliders */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Interest Rate */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="input-label" style={{ margin: 0 }}>Interest Rate</label>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-primary-light)' }}>{rate.toFixed(1)}%</span>
          </div>
          <input
            type="range"
            min="2"
            max="12"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginTop: 4 }}>
            <span>2%</span><span>12%</span>
          </div>
        </div>

        {/* Down Payment */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="input-label" style={{ margin: 0 }}>Down Payment</label>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-emerald)' }}>{downPct}% ({fmt(payment.downPayment)})</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={downPct}
            onChange={(e) => setDownPct(parseInt(e.target.value))}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginTop: 4 }}>
            <span>0%</span><span>50%</span>
          </div>
        </div>

        {/* Loan Term */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="input-label" style={{ margin: 0 }}>Loan Term</label>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-amber)' }}>{termYears} years</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[15, 20, 30].map((t) => (
              <button
                key={t}
                onClick={() => setTermYears(t)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  border: `1px solid ${termYears === t ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  background: termYears === t ? 'rgba(16,185,129,0.15)' : 'transparent',
                  color: termYears === t ? 'var(--accent-primary-light)' : 'var(--text-secondary)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {t}yr
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{
        marginTop: 20,
        padding: '14px',
        background: 'rgba(255,255,255,0.02)',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle)',
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 2 }}>Loan Amount</div>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>{fmt(payment.loanAmount)}</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 2 }}>Total Interest</div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-rose)' }}>{fmt(payment.totalInterest)}</div>
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 2 }}>Total Cost of Home</div>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>{fmt(payment.totalCost)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
