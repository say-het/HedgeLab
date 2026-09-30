import { useEffect, useRef, useState, useMemo } from "react";
import Globe from "react-globe.gl";
import * as THREE from "three";

export function FuturisticGlobe({ onMarketSelect }: { onMarketSelect?: (hub: any) => void }) {
  const globeRef = useRef<any>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 500, height: 500 });
  const [countries, setCountries] = useState({ features: [] });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountries);
  }, []);

  useEffect(() => {
    // Make globe responsive to the container
    const h = () => {
        if(containerRef.current) {
            setDimensions({
                width: containerRef.current.clientWidth,
                height: containerRef.current.clientHeight
            });
        }
    };
    h();
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  useEffect(() => {
    // Initial camera position
    if (globeRef.current) {
        globeRef.current.pointOfView({ lat: 20, lng: 70, altitude: 2 });
    }
  }, []);

  useEffect(() => {
    // Auto-rotate toggle
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = autoRotate;
      globeRef.current.controls().autoRotateSpeed = 1.2;
      globeRef.current.controls().enableZoom = true;
    }
  }, [autoRotate]);

  const hubs = useMemo(() => [
    { city: "Mumbai (NSE/BSE)", lat: 19.0760, lng: 72.8777, size: 0.8, symbols: [
        { ticker: "RELIANCE.NS", name: "Reliance Industries" }, { ticker: "TCS.NS", name: "Tata Consultancy" }, { ticker: "HDFCBANK.NS", name: "HDFC Bank" }, { ticker: "INFY.NS", name: "Infosys" }, { ticker: "ICICIBANK.NS", name: "ICICI Bank" }
    ] },
    { city: "New York (NYSE/NASDAQ)", lat: 40.7128, lng: -74.0060, size: 0.9, symbols: [
        { ticker: "AAPL", name: "Apple Inc." }, { ticker: "MSFT", name: "Microsoft" }, { ticker: "NVDA", name: "NVIDIA" }, { ticker: "AMZN", name: "Amazon" }, { ticker: "GOOGL", name: "Alphabet" }
    ] },
    { city: "Toronto (TSX)", lat: 43.6510, lng: -79.3470, size: 0.7, symbols: [
        { ticker: "RY.TO", name: "Royal Bank of Canada" }, { ticker: "TD.TO", name: "Toronto-Dominion Bank" }, { ticker: "ENB.TO", name: "Enbridge" }, { ticker: "CNR.TO", name: "Canadian National Rwy" }, { ticker: "CP.TO", name: "Canadian Pacific" }
    ] },
    { city: "Sao Paulo (B3)", lat: -23.5505, lng: -46.6333, size: 0.65, symbols: [
        { ticker: "VALE3.SA", name: "Vale S.A." }, { ticker: "PETR4.SA", name: "Petrobras" }, { ticker: "ITUB4.SA", name: "Itaú Unibanco" }, { ticker: "BBDC4.SA", name: "Banco Bradesco" }, { ticker: "ABEV3.SA", name: "Ambev" }
    ] },
    { city: "London (LSE)", lat: 51.5074, lng: -0.1278, size: 0.85, symbols: [
        { ticker: "AZN.L", name: "AstraZeneca" }, { ticker: "SHEL.L", name: "Shell plc" }, { ticker: "HSBA.L", name: "HSBC Holdings" }, { ticker: "ULVR.L", name: "Unilever" }, { ticker: "BP.L", name: "BP plc" }
    ] },
    { city: "Paris (Euronext)", lat: 48.8566, lng: 2.3522, size: 0.8, symbols: [
        { ticker: "MC.PA", name: "LVMH" }, { ticker: "OR.PA", name: "L'Oréal" }, { ticker: "TTE.PA", name: "TotalEnergies" }, { ticker: "RMS.PA", name: "Hermès" }, { ticker: "SAN.PA", name: "Sanofi" }
    ] },
    { city: "Frankfurt (FRA)", lat: 50.1109, lng: 8.6821, size: 0.6, symbols: [
        { ticker: "SAP.DE", name: "SAP SE" }, { ticker: "SIE.DE", name: "Siemens" }, { ticker: "ALV.DE", name: "Allianz" }, { ticker: "MRK.DE", name: "Merck KGaA" }, { ticker: "DTE.DE", name: "Deutsche Telekom" }
    ] },
    { city: "Tokyo (TSE)", lat: 35.6762, lng: 139.6503, size: 0.75, symbols: [
        { ticker: "7203.T", name: "Toyota Motor" }, { ticker: "6758.T", name: "Sony Group" }, { ticker: "8306.T", name: "Mitsubishi UFJ" }, { ticker: "9984.T", name: "SoftBank Group" }, { ticker: "6861.T", name: "Keyence" }
    ] },
    { city: "Hong Kong (HKEX)", lat: 22.3193, lng: 114.1694, size: 0.7, symbols: [
        { ticker: "0700.HK", name: "Tencent Holdings" }, { ticker: "3690.HK", name: "Meituan" }, { ticker: "9988.HK", name: "Alibaba Group" }, { ticker: "1299.HK", name: "AIA Group" }, { ticker: "0941.HK", name: "China Mobile" }
    ] },
    { city: "Shanghai (SSE)", lat: 31.2304, lng: 121.4737, size: 0.65, symbols: [
        { ticker: "600519.SS", name: "Kweichow Moutai" }, { ticker: "601398.SS", name: "ICBC" }, { ticker: "601857.SS", name: "PetroChina" }, { ticker: "601288.SS", name: "Agricultural Bank" }, { ticker: "601988.SS", name: "Bank of China" }
    ] },
    { city: "Singapore (SGX)", lat: 1.3521, lng: 103.8198, size: 0.65, symbols: [
        { ticker: "D05.SI", name: "DBS Group" }, { ticker: "O39.SI", name: "OCBC Bank" }, { ticker: "U11.SI", name: "UOB" }, { ticker: "Z74.SI", name: "Singtel" }, { ticker: "C52.SI", name: "ComfortDelGro" }
    ] },
    { city: "Sydney (ASX)", lat: -33.8688, lng: 151.2093, size: 0.5, symbols: [
        { ticker: "BHP.AX", name: "BHP Group" }, { ticker: "CBA.AX", name: "Commonwealth Bank" }, { ticker: "CSL.AX", name: "CSL Limited" }, { ticker: "NAB.AX", name: "NAB" }, { ticker: "WBC.AX", name: "Westpac" }
    ] },
    { city: "Crypto Network (Node)", lat: 37.3875, lng: -122.0575, size: 0.8, symbols: [
        { ticker: "BTC-USD", name: "Bitcoin" }, { ticker: "ETH-USD", name: "Ethereum" }, { ticker: "SOL-USD", name: "Solana" }, { ticker: "BNB-USD", name: "BNB" }, { ticker: "XRP-USD", name: "XRP" }
    ] },
    { city: "Interbank Forex (Zürich)", lat: 47.3769, lng: 8.5417, size: 0.75, symbols: [
        { ticker: "EURUSD=X", name: "EUR/USD" }, { ticker: "GBPUSD=X", name: "GBP/USD" }, { ticker: "JPY=X", name: "USD/JPY" }, { ticker: "EURCHF=X", name: "EUR/CHF" }, { ticker: "AUDUSD=X", name: "AUD/USD" }
    ] },
  ], []);

  // Generate Institutional Trading Arcs (Connections between global hubs)
  const arcs = useMemo(() => {
    const data = [];
    for (let i = 0; i < hubs.length; i++) {
        for (let j = 0; j < hubs.length; j++) {
            if (i !== j && Math.random() > 0.6) { // Sparse connections
                data.push({
                    startLat: hubs[i].lat,
                    startLng: hubs[i].lng,
                    endLat: hubs[j].lat,
                    endLng: hubs[j].lng,
                    color: Math.random() > 0.5 ? '#00ff9d' : '#0ea5e9' // Neon green / Cyan bloomberg colors
                });
            }
        }
    }
    return data;
  }, [hubs]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'transparent' }}>
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          animateIn={true}
          showAtmosphere={true}
          atmosphereColor="#0ea5e9"
          atmosphereAltitude={0.15}
          backgroundColor="rgba(0,0,0,0)" // Transparent so we see the space background of our desktop
          
          // Hex Polygon Mode for Digital Grid Look
          hexPolygonsData={countries.features}
          hexPolygonResolution={3}
          hexPolygonMargin={0.5}
          hexPolygonColor={() => 'rgba(14, 165, 233, 0.15)'}
          hexPolygonAltitude={0.01}
          
          // Transparent base globe
          globeMaterial={new THREE.MeshStandardMaterial({ 
            color: '#020617', 
            transparent: true, 
            opacity: 0.85,
            roughness: 0.9,
          })}

          // Arcs Configuration
          arcsData={arcs}
          arcColor="color"
          arcDashLength={0.5}
          arcDashGap={2}
          arcDashInitialGap={() => Math.random() * 5}
          arcDashAnimateTime={2000}
          arcStroke={0.6}
          arcAltitudeAutoScale={0.3}

          // Hubs Configuration (Rings & Points)
          ringsData={hubs}
          ringColor={() => (t: number) => `rgba(0, 255, 157, ${1 - t})`}
          ringMaxRadius={(d: any) => d.size * 5}
          ringPropagationSpeed={2}
          ringRepeatPeriod={800}
          
          pointsData={hubs}
          pointColor={() => '#00ff9d'}
          pointAltitude={0.02}
          pointRadius={(d: any) => d.size * 1.5}
          pointsMerge={false}
          onPointClick={(point) => {
             globeRef.current.pointOfView({ lat: (point as any).lat, lng: (point as any).lng, altitude: 0.6 }, 1000);
             if (onMarketSelect) onMarketSelect(point);
          }}
          

          // Labels
          labelsData={hubs}
          labelLat={d => (d as any).lat}
          labelLng={d => (d as any).lng}
          labelText={d => (d as any).city}
          labelSize={1.2}
          labelDotRadius={0.3}
          labelColor={() => '#edf7ff'}
          labelResolution={2}
          labelAltitude={0.05}
          onLabelClick={(label) => {
             globeRef.current.pointOfView({ lat: (label as any).lat, lng: (label as any).lng, altitude: 0.6 }, 1000);
             if (onMarketSelect) onMarketSelect(label);
          }}
        />
        
        <div style={{ position: 'absolute', bottom: '16px', left: '16px', display: 'flex', gap: 12 }}>
            <div style={{ color: '#00ff9d', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', background: 'rgba(0,20,10,0.6)', padding: '6px 12px', border: '1px solid rgba(0,255,157,0.3)', borderRadius: '4px', backdropFilter: 'blur(4px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00ff9d', boxShadow: '0 0 8px #00ff9d' }}></div>
                    Institutional Flows Active
                </div>
            </div>
            <button onClick={() => setAutoRotate(!autoRotate)} style={{ color: autoRotate ? '#38bdf8' : '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', cursor: 'pointer', background: 'rgba(15,23,42,0.8)', padding: '6px 12px', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '4px', backdropFilter: 'blur(4px)' }}>
                {autoRotate ? 'ROTATION: ON' : 'ROTATION: OFF'}
            </button>
        </div>
    </div>
  );
}
