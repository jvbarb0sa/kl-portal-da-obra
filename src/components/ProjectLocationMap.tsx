import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';
import type { Project } from '@/types';

interface Props {
  project: Project;
  height?: number;
}

export function ProjectLocationMap({ project, height = 280 }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || project.latitude == null || project.longitude == null) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, { zoomControl: true, scrollWheelZoom: false }).setView(
      [project.latitude, project.longitude], 16
    );
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map);

    const color = '#10b981';
    const icon = L.divIcon({
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
      html: `<div style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);"><div style="transform:rotate(45deg);width:12px;height:12px;background:white;border-radius:50%;"></div></div>`,
    });

    const addressParts = [project.address, project.neighborhood, project.city, project.state].filter(Boolean);
    L.marker([project.latitude, project.longitude], { icon })
      .addTo(map)
      .bindPopup(`<strong>${project.name}</strong>${addressParts.length ? '<br/>' + addressParts.join(', ') : ''}`);

    return () => { map.remove(); mapInstanceRef.current = null; };
  }, [project.latitude, project.longitude, project.name, project.address, project.neighborhood, project.city, project.state]);

  if (project.latitude == null || project.longitude == null) return null;

  return (
    <div className="bg-card border border-border overflow-hidden" style={{ borderRadius: 6 }}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Localização da Obra</span>
        {project.address && (
          <span className="ml-auto text-[12px] text-muted-foreground truncate">
            {[project.address, project.city, project.state].filter(Boolean).join(', ')}
          </span>
        )}
      </div>
      <div ref={mapRef} style={{ height, width: '100%' }} />
    </div>
  );
}
