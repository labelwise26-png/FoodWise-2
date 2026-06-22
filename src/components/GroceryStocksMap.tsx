import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, Layers, Compass
} from 'lucide-react';
import { fetchNearestGrocers, GrocerStore } from '../utils/locationUtils';

interface GroceryStocksMapProps {
  userLat: number;
  userLng: number;
  userCity: string;
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  onStoreSelect?: (store: GrocerStore) => void;
  stores?: GrocerStore[];
  isLoading?: boolean;
}

export default function GroceryStocksMap({
  userLat,
  userLng,
  userCity,
  lang,
  theme,
  onStoreSelect,
  stores: propStores,
  isLoading: propIsLoading
}: GroceryStocksMapProps) {
  const [internalStores, setInternalStores] = useState<GrocerStore[]>([]);
  const [selectedStore, setSelectedStore] = useState<GrocerStore | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeRadarAngle, setActiveRadarAngle] = useState(0);
  const [internalIsLoading, setInternalIsLoading] = useState(false);

  // Derive active stores and loading state from props or fallback to internal state
  const stores = propStores !== undefined ? propStores : internalStores;
  const isLoading = propIsLoading !== undefined ? propIsLoading : internalIsLoading;

  // Generate nearest stores dynamically around the user's current coordinates ONLY when not supplied by parent props
  useEffect(() => {
    if (propStores !== undefined) {
      setSelectedStore(null); // Reset when user location/props update
      return;
    }
    setInternalStores([]);
    setSelectedStore(null);
    setInternalIsLoading(true);

    let active = true;
    fetchNearestGrocers(userLat, userLng, lang)
      .then(calculatedStores => {
        if (active) {
          setInternalStores(calculatedStores);
        }
      })
      .catch(err => {
        console.error("Error fetching nearest grocers:", err);
      })
      .finally(() => {
        if (active) {
          setInternalIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [userLat, userLng, lang, propStores]);

  // Ensure the radar animation sweep looks exquisite
  useEffect(() => {
    let animId: number;
    const tick = () => {
      setActiveRadarAngle(prev => (prev + 1.2) % 360);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Draw local vector radar simulation onto the HTML Canvas context
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high density retina screens
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxRadius = Math.min(cx, cy) - 25;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    // Background depending on theme
    ctx.fillStyle = theme === 'dark' ? '#09090b' : '#faf9f6';
    ctx.fillRect(0, 0, w, h);

    // Draw grid rings
    const rings = [0.25, 0.5, 0.75, 1.0];
    rings.forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadius * r, 0, Math.PI * 2);
      ctx.strokeStyle = theme === 'dark' 
        ? `rgba(244, 63, 94, ${0.05 + r * 0.1})` 
        : `rgba(225, 29, 72, ${0.04 + r * 0.08})`;
      ctx.lineWidth = i === rings.length - 1 ? 1.5 : 1;
      ctx.stroke();

      // Range text labels
      ctx.fillStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.35)';
      ctx.font = '8px monospace';
      ctx.fillText(`${(r * 2.5).toFixed(1)}km`, cx + 5, cy - maxRadius * r - 2);
    });

    // Draw Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - maxRadius, cy);
    ctx.lineTo(cx + maxRadius, cy);
    ctx.moveTo(cx, cy - maxRadius);
    ctx.lineTo(cx, cy + maxRadius);
    ctx.strokeStyle = theme === 'dark' ? 'rgba(244, 63, 94, 0.08)' : 'rgba(225, 29, 72, 0.06)';
    ctx.stroke();

    // Draw Radar Sweep
    const scanRad = activeRadarAngle * Math.PI / 180;
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxRadius);
    gradient.addColorStop(0, theme === 'dark' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(225, 29, 72, 0.12)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxRadius, scanRad - 0.4, scanRad, false);
    ctx.lineTo(cx, cy);
    ctx.fill();

    // Draw radar sweep line
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(scanRad) * maxRadius, cy + Math.sin(scanRad) * maxRadius);
    ctx.strokeStyle = theme === 'dark' ? 'rgba(244, 63, 94, 0.4)' : 'rgba(225, 29, 72, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw user central point
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#e11d48'; // Rose Red
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pulsing outer halo for user
    const pulseFactor = (Date.now() % 1600) / 1600;
    ctx.beginPath();
    ctx.arc(cx, cy, 6 + pulseFactor * 14, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(225, 29, 72, ${1 - pulseFactor})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw Store Markers
    stores.forEach(store => {
      // Calculate pixel coordinates based on latOffset / lngOffset
      const latDiff = store.lat - userLat;
      const lngDiff = store.lng - userLng;

      // Scale up factor to fit maxRadius
      // We know max lat/lng offset generated is around ~0.015
      const maxOffset = 0.016; 
      const px = cx + (lngDiff / maxOffset) * maxRadius;
      const py = cy - (latDiff / maxOffset) * maxRadius; // invert Y for map screen coordinates

      const isHovered = selectedStore?.name === store.name;

      // Pulse ring for store if selected
      if (isHovered) {
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)'; // Emerald green highlight
        ctx.fill();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw Store pin
      ctx.beginPath();
      ctx.arc(px, py, isHovered ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? '#10b981' : '#4f46e5'; // Emerald if active, otherwise Indigo
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Store name text tags
      ctx.fillStyle = theme === 'dark' ? '#eceff1' : '#1c1e21';
      ctx.font = isHovered ? '9.5px sans-serif' : '8.5px sans-serif';
      ctx.fillText(store.name.split(' (')[0], px + 10, py + 3);

      // Distance callout label
      ctx.fillStyle = '#f43f5e';
      ctx.font = '8px monospace';
      ctx.fillText(store.distance, px + 10, py + 12);
    });

  }, [stores, selectedStore, activeRadarAngle, userLat, userLng, theme]);

  // Handle manual clicks on the Canvas simulated radar map
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || stores.length === 0) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const maxRadius = Math.min(cx, cy) - 25;

    let closestStore: GrocerStore | null = null;
    let minDistance = 25; // Click radius hitbox

    stores.forEach(store => {
      const latDiff = store.lat - userLat;
      const lngDiff = store.lng - userLng;
      const maxOffset = 0.016; 
      const px = cx + (lngDiff / maxOffset) * maxRadius;
      const py = cy - (latDiff / maxOffset) * maxRadius;

      const clickDist = Math.sqrt((clickX - px) * (clickX - px) + (clickY - py) * (clickY - py));
      if (clickDist < minDistance) {
        minDistance = clickDist;
        closestStore = store;
      }
    });

    if (closestStore) {
      setSelectedStore(closestStore);
      if (onStoreSelect) onStoreSelect(closestStore);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-rose-500" />
          <h4 className="text-xs font-black uppercase tracking-wider">
            {lang === 'en' ? "Dynamic Geo-Stock Mapper" : "Pemetaan Stok Geo-Dinamik"}
          </h4>
        </div>

        {/* Sync Indicator */}
        <div className={`flex items-center gap-1.5 text-[9px] font-bold py-0.5 px-2.5 rounded-full border ${
          isLoading
            ? 'text-amber-600 bg-amber-500/10 border-amber-500/20'
            : 'text-emerald-600 bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/20'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-ping'}`}></span>
          {isLoading 
            ? (lang === 'en' ? "FETCHING REAL-WORLD MAP DATA..." : "MEMBACA DATA PETA SEBENAR...") 
            : (lang === 'en' ? "SYNCED WITH DEVICE LOCATION" : "TERSEGERAK DENGAN LOKASI PERANTI")}
        </div>
      </div>

      {/* Main Radar HUD Box */}
      <div className="relative rounded-3xl overflow-hidden border border-rose-100/40 dark:border-zinc-800 h-[280px] shadow-sm group">
        <div className="w-full h-full relative cursor-crosshair">
          <canvas 
            ref={canvasRef} 
            onClick={handleCanvasClick} 
            className="w-full h-full block"
          />
          {/* Center HUD Compass indicator */}
          <div className="absolute top-3 left-3 bg-white/70 dark:bg-zinc-950/70 py-1 px-2.5 rounded-xl border border-rose-100/10 text-[8.5px] font-mono select-none space-y-0.5 backdrop-blur-xs">
            <p className="text-zinc-400 font-extrabold uppercase flex items-center gap-1">
              <Compass className="w-3 h-3 text-rose-500 animate-spin-slow" />
              RADAR ACTIVE MICROCLIMATE HUD
            </p>
            <p className="text-zinc-800 dark:text-zinc-100 font-black">
              {userCity || (lang === 'en' ? "Kuala Lumpur" : "Kuala Lumpur")} (± {userLat.toFixed(4)}°N, {userLng.toFixed(4)}°E)
            </p>
          </div>

          {/* Tap Tip */}
          <div className="absolute bottom-3 left-3 right-3 text-center pointer-events-none">
            <span className="text-[7.5px] bg-indigo-600 text-white font-mono uppercase tracking-widest px-2.5 py-1 rounded shadow-2xs">
              ⚡ {lang === 'en' ? "Tap shop nodes to audit microclimate humidity of stocked items" : "Sentuh nod kedai untuk memeriksa kelembapan mikroklimat barangan runcit"}
            </span>
          </div>
        </div>
      </div>

      {/* Selected Grocer Stock Highlight Widget */}
      {selectedStore && (
        <div className={`p-4 rounded-3xl border animate-fade-in ${
          theme === 'dark' ? 'bg-zinc-900/50 border-zinc-800' : 'bg-emerald-500/5 border-emerald-100/30'
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-rose-100/20 dark:border-zinc-800/60 mb-3">
            <div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <h5 className="text-xs font-black">{selectedStore.name}</h5>
              </div>
              <p className="text-[10px] text-zinc-400 font-bold">
                📍 {selectedStore.distance} {lang === 'en' ? "away from your detected coordinates" : "jarak dari koordinat anda"}
              </p>
            </div>

            <div className="text-right">
              <span className="text-[8px] uppercase font-bold text-slate-400 block tracking-wide">Storage humidity</span>
              <strong className="text-[11px] font-black text-rose-600 font-mono">{selectedStore.humidity} Humidity ({selectedStore.temp})</strong>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[8px] uppercase tracking-wider font-extrabold text-slate-400">
              <span>{lang === 'en' ? "Stock Item in DB" : "Item Stok dalam Pangkalan"}</span>
              <span>{lang === 'en' ? "Quantity / Quality Check" : "Kuantiti / Skor Kesegaran"}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {selectedStore.stocks.map((stock, i) => (
                <div 
                  key={i}
                  className="bg-white dark:bg-zinc-950 p-2.5 rounded-2xl border border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <div>
                      <span className="font-extrabold text-zinc-800 dark:text-zinc-200 block truncate">{stock.productName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="bg-slate-50 dark:bg-zinc-800 font-mono py-0.5 px-2 rounded-md font-extrabold text-[10px]">
                      QTY: {stock.qty}
                    </span>
                    <span className={`font-mono font-black ${
                      stock.freshScore >= 95 ? 'text-emerald-500' : 'text-amber-500'
                    }`}>
                      {stock.freshScore}% Fsh
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            <p className="text-[8.5px] text-slate-400 leading-snug pt-1 text-center font-bold">
              🌟 {lang === 'en' 
                ? "Bacterial spoilage coefficients at this shop are synchronized based on active microclimate sensors." 
                : "Koefisien pereputan bakteria di cawangan ini diselaraskan berasaskan penderia mikroklimat aktif."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
