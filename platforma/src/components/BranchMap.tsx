'use client';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { MapPoint } from './BranchMapLoader';

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export default function BranchMap({ points }: { points: MapPoint[] }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { scrollWheelZoom: false, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
    const icon = L.divIcon({ className: '', html: '<span style="display:block;width:18px;height:18px;border-radius:50%;background:#CCFF00;border:3px solid #090A0F;box-shadow:0 0 0 2px #CCFF00"></span>', iconSize: [18, 18], iconAnchor: [9, 9] });
    const ms = points.map(p => L.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name }).addTo(map)
      .bindPopup(`<b>${esc(p.name)}</b><br><small>${esc(p.address)}</small><br><a href="${esc(p.href)}">→</a>`));
    if (ms.length) map.fitBounds(L.featureGroup(ms).getBounds().pad(0.3), { maxZoom: 11 });
    else map.setView([41.3, 69.3], 7);
    return () => { map.remove(); };
  }, [points]);
  return <div ref={el} className="h-full w-full" />;
}
