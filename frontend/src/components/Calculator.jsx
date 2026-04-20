import { useState } from 'react';
import { Settings, Calculator as CalcIcon } from 'lucide-react';
import Dashboard from './Dashboard';
import MortgageSlider from './MortgageSlider';

export default function Calculator() {
  const [prediction, setPrediction] = useState(null);

  return (
    <div className="fade-in-up" style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: 12 }}>Property Calculator</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
          Predict home values using our XGBoost model and simulate mortgage scenarios.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: 32 }}>
        
        {/* ML Prediction Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-primary)', fontWeight: 700, fontSize: '18px' }}>
            <Settings size={20} color="var(--accent-primary)" />
            AI Valuation Engine
          </div>
          <Dashboard onPrediction={setPrediction} />
        </div>

        {/* Mortgage Simulator Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-primary)', fontWeight: 700, fontSize: '18px' }}>
            <CalcIcon size={20} color="var(--accent-cyan)" />
            Financing Simulator
          </div>
          <MortgageSlider price={prediction?.predicted_price} />
        </div>

      </div>
    </div>
  );
}
