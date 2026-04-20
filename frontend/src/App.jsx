import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Home as HomeIcon, LineChart, Map as MapIcon, Calculator as CalcIcon, MessageSquare, Menu, X, Activity } from 'lucide-react';
import { getGeoStats } from './api';

// Pages
import Home from './components/Home';
import Analytics from './components/Analytics';
import Calculator from './components/Calculator';
import MapPage from './components/MapPage';
import AskEstia from './components/AskEstia';
import MortgageRates from './components/MortgageRates';

export default function App() {
  const [geoStats, setGeoStats] = useState(null);
  const [geoLoading, setGeoLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    getGeoStats()
      .then((data) => setGeoStats(data))
      .catch((err) => console.warn('Failed to fetch geo stats', err))
      .finally(() => setGeoLoading(false));
  }, []);

  const navLinks = [
    { path: '/', label: 'Home', icon: HomeIcon },
    { path: '/analytics', label: 'Analytics', icon: LineChart },
    { path: '/calculator', label: 'Calculator', icon: CalcIcon },
    { path: '/mortgage-rates', label: 'Mortgage Rates', icon: Activity },
    { path: '/map', label: 'Map Explorer', icon: MapIcon },
    { path: '/ask', label: 'Ask Estia', icon: MessageSquare },
  ];

  return (
    <BrowserRouter>
      <div style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        background: 'var(--bg-primary)',
      }}>
        {/* Mobile Toggle */}
        <button
          className="md:hidden"
          onClick={() => setSidebarOpen(true)}
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            zIndex: 50,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '8px',
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          <Menu size={20} />
        </button>

        {/* Sidebar */}
        <aside style={{
          width: '280px',
          minWidth: '280px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
          position: 'relative',
          transition: 'transform 0.3s ease',
          zIndex: 100,
        }} className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          
          <button
            className="md:hidden"
            onClick={() => setSidebarOpen(false)}
            style={{
              position: 'absolute',
              top: 20,
              right: 20,
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>

          {/* Logo */}
          <div style={{
            padding: '24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 12px rgba(16,185,129,0.3)',
              color: '#050505',
            }}>
              <HomeIcon size={22} strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontSize: '22px', fontWeight: 900, letterSpacing: '0.02em', color: 'var(--text-primary)' }}>
                ESTIA
              </div>
              <div style={{ fontSize: '10px', color: 'var(--accent-primary)', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                Intelligence
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav style={{
            flex: 1,
            padding: '24px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, paddingLeft: 12 }}>
              Menu
            </div>
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  borderRadius: '10px',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive ? 'rgba(16,185,129,0.1)' : 'transparent',
                  fontWeight: isActive ? 700 : 500,
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  border: `1px solid ${isActive ? 'rgba(16,185,129,0.2)' : 'transparent'}`,
                })}
              >
                <link.icon size={18} />
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Status */}
          <div style={{
            padding: '20px 24px',
            borderTop: '1px solid var(--border-subtle)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '12px', color: 'var(--text-secondary)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)', boxShadow: '0 0 8px rgba(16,185,129,0.6)' }} />
              System Online
            </div>
            <div style={{ marginTop: 8, fontSize: '11px', color: 'var(--text-muted)' }}>
              {geoLoading ? 'Loading models...' : `Loaded ${geoStats?.zip_count?.toLocaleString()} ZIPs`}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main style={{
          flex: 1,
          height: '100%',
          overflowY: 'auto',
          position: 'relative',
        }}>
          {geoLoading && (
            <div style={{
              position: 'fixed',
              top: 20,
              right: 20,
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              padding: '8px 16px',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              zIndex: 1000,
            }}>
              <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Connecting...</span>
            </div>
          )}

          <Routes>
            <Route path="/" element={<Home geoStats={geoStats} loading={geoLoading} />} />
            <Route path="/analytics" element={<Analytics geoStats={geoStats} />} />
            <Route path="/calculator" element={<Calculator />} />
            <Route path="/mortgage-rates" element={<MortgageRates />} />
            <Route path="/map" element={<MapPage geoStats={geoStats} />} />
            <Route path="/ask" element={<AskEstia />} />
          </Routes>
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar {
            position: absolute;
            transform: translateX(-100%);
          }
          .sidebar.open {
            transform: translateX(0);
          }
        }
      `}</style>
    </BrowserRouter>
  );
}
