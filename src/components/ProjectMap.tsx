import { useEffect, useRef } from 'react';
import type { Project } from '@/types';
import { MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Status colors matching design system
const STATUS_COLORS: Record<string, string> = {
  active: '#10b981',
  risk: '#ef4444',
  cooling: '#f59e0b',
  completed: '#6b7280',
  paused: '#8b5cf6',
  lost: '#374151',
};

function createMarkerIcon(status: string) {
  const color = STATUS_COLORS[status] || '#10b981';
  return L.divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
    html: `<div style="
      width:28px;height:28px;display:flex;align-items:center;justify-content:center;
      background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);
      border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);
    "><div style="transform:rotate(45deg);width:10px;height:10px;background:white;border-radius:50%;"></div></div>`,
  });
}

interface ProjectMapProps {
  projects: Project[];
  className?: string;
  height?: number;
  onProjectClick?: (projectId: string) => void;
}

const STATUS_LABELS: Record<string, string> = {
  active: 'Ativo',
  risk: 'Em Risco',
  cooling: 'Esfriando',
  completed: 'Concluído',
  paused: 'Pausado',
  lost: 'Perdido',
};

export function ProjectMap({ projects, className = '', height = 320, onProjectClick }: ProjectMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const geoProjects = projects.filter(p => p.latitude != null && p.longitude != null);

  useEffect(() => {
    if (!mapRef.current || geoProjects.length === 0) return;

    // Cleanup previous instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);

    const markers: L.LatLng[] = [];

    geoProjects.forEach(p => {
      const lat = p.latitude!;
      const lng = p.longitude!;
      const latlng = L.latLng(lat, lng);
      markers.push(latlng);

      const marker = L.marker(latlng, { icon: createMarkerIcon(p.status) }).addTo(map);

      const statusColor = STATUS_COLORS[p.status] || '#10b981';
      const popup = L.popup({ closeButton: false, className: 'kl-popup' }).setContent(`
        <div style="font-family:inherit;min-width:160px;">
          <p style="font-size:13px;font-weight:600;color:#0d1829;margin:0 0 4px;">${p.name}</p>
          ${p.address ? `<p style="font-size:11px;color:#718096;margin:0 0 6px;">${p.address}</p>` : ''}
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${statusColor};"></span>
            <span style="font-size:10px;font-weight:600;color:${statusColor};text-transform:uppercase;letter-spacing:0.05em;">${STATUS_LABELS[p.status] || p.status}</span>
          </div>
        </div>
      `);

      marker.bindPopup(popup);

      if (onProjectClick) {
        marker.on('click', () => onProjectClick(p.id));
      }
    });

    if (markers.length === 1) {
      map.setView(markers[0], 14);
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
      {/* Legend */}
      <div className="absolute bottom-2 left-2 bg-card/90 backdrop-blur-sm border border-border rounded-[6px] px-2.5 py-1.5 flex items-center gap-3 z-[1000]">
        {['active', 'risk', 'cooling'].map(s => (
          <div key={s} className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[s] }} />
            <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">
              {STATUS_LABELS[s]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
