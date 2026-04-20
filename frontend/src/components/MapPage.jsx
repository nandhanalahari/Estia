import { useMemo, useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, ZoomControl, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function MarkersLayer({ points }) {
  const [bounds, setBounds] = useState(null);
  const [zoom, setZoom] = useState(4);

  const map = useMapEvents({
    moveend: () => {
      setBounds(map.getBounds());
      setZoom(map.getZoom());
    },
    zoomend: () => {
      setBounds(map.getBounds());
      setZoom(map.getZoom());
    }
  });

  // Init bounds
  useEffect(() => {
    setBounds(map.getBounds());
    setZoom(map.getZoom());
  }, [map]);

  const visiblePoints = useMemo(() => {
    if (zoom < 6) return []; // Don't show points until zoomed in
    if (!bounds) return [];
    
    // Filter points that exist within the current bounding box
    return points.filter(p => bounds.contains([p.lat, p.lng]));
  }, [points, bounds, zoom]);

  return (
    <>
      {zoom < 6 && (
        <div style={{
          position: 'absolute', top: 30, left: '50%', transform: 'translateX(-50%)', zIndex: 1000,
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', padding: '12px 24px', 
          borderRadius: '30px', color: '#34d399', fontWeight: 600, border: '1px solid #10b981',
          boxShadow: '0 4px 15px rgba(16, 185, 129, 0.2)'
        }}>
          Zoom in to view property metrics
        </div>
      )}

      {visiblePoints.map((pt) => {
        const bgBadgeColor = pt.valueCategory === 'undervalued' ? 'rgba(16,185,129,0.2)' : pt.valueCategory === 'overpriced' ? 'rgba(244,63,94,0.2)' : 'rgba(245,158,11,0.2)';
        const textBadgeColor = pt.valueCategory === 'undervalued' ? '#34d399' : pt.valueCategory === 'overpriced' ? '#fb7185' : '#fbbf24';

        return (
          <CircleMarker
            key={pt.zip}
            center={[pt.lat, pt.lng]}
            radius={zoom > 8 ? 8 : 5}
            pathOptions={{ 
              color: pt.color,
              fillColor: pt.color,
              fillOpacity: 0.6,
              weight: 1
            }}
          >
            <Popup className="estia-leaflet-popup">
              <div style={{ fontFamily: 'Inter, sans-serif' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 8px 0', color: '#f1f5f9' }}>
                  ZIP {pt.zip}
                </h3>
                <div style={{ display: 'grid', gap: '6px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                    <span style={{ color: '#94a3b8' }}>Avg Price</span>
                    <span style={{ fontWeight: 600, color: '#f1f5f9' }}>${Math.round(pt.avgPrice).toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                    <span style={{ color: '#94a3b8' }}>$/sqft</span>
                    <span style={{ fontWeight: 600, color: '#f1f5f9' }}>${Math.round(pt.pricePerSqft)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                    <span style={{ color: '#94a3b8' }}>Listings</span>
                    <span style={{ fontWeight: 600, color: '#f1f5f9' }}>{pt.count}</span>
                  </div>
                  <div style={{ marginTop: '8px', textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: bgBadgeColor,
                      color: textBadgeColor,
                    }}>
                      {pt.valueCategory}
                    </span>
                  </div>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
}

export default function MapPage({ geoStats }) {
  
  const points = useMemo(() => {
    if (!geoStats?.zip_stats) return [];
    
    return Object.entries(geoStats.zip_stats)
      .map(([zip, data]) => {
        // Use real lat/lng injected by backend in train.py (pgeocode)
        if (!data.lat || !data.lng) return null;

        let valueCategory = 'fair';
        if (data.avg_price_sqft < 150) valueCategory = 'undervalued';
        else if (data.avg_price_sqft > 350) valueCategory = 'overpriced';

        const color = valueCategory === 'undervalued' ? '#10b981' : 
                      valueCategory === 'overpriced' ? '#f43f5e' : '#f59e0b';

        return {
          zip,
          lat: data.lat,
          lng: data.lng,
          avgPrice: data.avg_price || 0,
          pricePerSqft: data.avg_price_sqft || 0,
          count: data.count,
          valueCategory,
          color
        };
      }).filter(Boolean); // removes nulls
  }, [geoStats]);

  return (
    <div className="map-container fade-in-up" style={{ position: 'relative', height: '100%', width: '100%', background: '#0a0a0a' }}>
      
      <MapContainer 
        center={[39.8283, -98.5795]} 
        zoom={4} 
        style={{ height: '100%', width: '100%', outline: 'none' }}
        zoomControl={false}
        preferCanvas={true}
      >
        <ZoomControl position="topright" />
        
        {/* CartoDB Dark Matter Base Map */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        <MarkersLayer points={points} />
      </MapContainer>

      {/* Legend overlay */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        left: 40,
        background: 'rgba(10, 10, 10, 0.85)',
        backdropFilter: 'blur(12px)',
        borderRadius: '12px',
        padding: '16px 20px',
        border: '1px solid rgba(255,255,255,0.06)',
        fontSize: '12px',
        zIndex: 1000,
        minWidth: '200px',
      }}>
        <div style={{ fontWeight: 700, marginBottom: 16, color: '#f1f5f9', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Price Density</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#10b981' }} />
          <span style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>Undervalued</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#f59e0b' }} />
          <span style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>Fair Value</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#f43f5e' }} />
          <span style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>Overpriced</span>
        </div>
      </div>

    </div>
  );
}
