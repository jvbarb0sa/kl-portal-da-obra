import { useEffect, useRef } from 'react';
import type { Project } from '@/types';
import { MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Unified marker style with ProjectLocationMap
const MARKER_COLOR = '#f97316';

function createMarkerIcon() {
  return L.divIcon({
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
    html: `<div style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:${MARKER_COLOR};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);"><div style="transform:rotate(45deg);width:12px;height:12px;background:white;border-radius:50%;"></div></div>`,
  });
}

interface ProjectMapProps {
  projects: Project[];
  className?: string;
  height?: number;
  onProjectClick?: (projectId: string) => void;
}

export function ProjectMap({ projects, className = '', height = 320, onProjectClick }: ProjectMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const geoProjects = projects.filter(p => p.latitude != null && p.longitude != null);

  useEffect(() => {
    if (!mapRef.current || geoProjects.length === 0) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      attribution: '© Google Maps',
      subdomains: ['0', '1', '2', '3'],
      maxZoom: 20,
    }).addTo(map);

    const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
    const markers: L.LatLng[] = [];

    geoProjects.forEach(p => {
      const lat = p.latitude!;
      const lng = p.longitude!;
      const latlng = L.latLng(lat, lng);
      markers.push(latlng);

      const marker = L.marker(latlng, { icon: createMarkerIcon() }).addTo(map);

      const addressParts = [p.address, p.neighborhood, p.city, p.state].filter(Boolean);
      const query = encodeURIComponent(addressParts.length ? addressParts.join(', ') : `${lat},${lng}`);
      const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
      const amapsUrl = `https://maps.apple.com/?q=${query}&ll=${lat},${lng}`;

      const popupHtml = `
        <div style="min-width:200px;font-family:inherit;">
          <strong style="font-size:13px;">${p.name}</strong>
          ${addressParts.length ? `<div style="font-size:12px;color:#64748b;margin-top:4px;">${addressParts.join(', ')}</div>` : ''}
          <div style="display:flex;gap:6px;margin-top:10px;">
            <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;padding:6px 10px;background:#10b981;color:white;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;">Google Maps</a>
            ${isApple ? `<a href="${amapsUrl}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;padding:6px 10px;background:#0f172a;color:white;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;">Apple Maps</a>` : ''}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);

      if (onProjectClick) {
        marker.on('click', () => onProjectClick(p.id));
      }
    });

    if (markers.length === 1) {
      map.setView(markers[0], 16);
    } else if (markers.length > 1) {
      const bounds = L.latLngBounds(markers);
      map.fitBounds(bounds, { padding: [30, 30] });
    }

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [geoProjects.map(p => `${p.id}-${p.latitude}-${p.longitude}`).join(',')]);

  if (geoProjects.length === 0) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-secondary/30 border border-border rounded-[6px] ${className}`}
        style={{ height }}
      >
        <MapPin className="h-5 w-5 text-muted-foreground/30 mb-2" />
        <p className="text-[12px] text-muted-foreground">Nenhuma obra com localização cadastrada</p>
        <p className="text-[10px] text-muted-foreground/60 mt-0.5">Adicione o CEP ao criar uma obra</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-[6px] border border-border ${className}`} style={{ height }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
