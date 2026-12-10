import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Layers, AlertCircle } from 'lucide-react';
import type { EmergencyIncident, ReliefRequest } from '../../types/dashboard';

interface RegionalMapProps {
  incidents: EmergencyIncident[];
  reliefRequests: ReliefRequest[];
}

const SEVERITY_COLORS: Record<string, string> = {
  Critical: '#dc2626',
  High: '#d97706',
  Medium: '#1e3a8a',
  Low: '#475569',
};

export const RegionalMap: React.FC<RegionalMapProps> = ({
  incidents,
  reliefRequests,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [selectedInfo, setSelectedInfo] = useState<{
    kind: 'Incident' | 'Relief Request';
    id: string;
    title: string;
    subtitle: string;
    badge: string;
  } | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    try {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [26.85, 93.1],
        zoom: 7,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      const bounds: L.LatLngTuple[] = [];

      incidents.forEach((inc) => {
        if (!inc.coordinates) return;
        const { lat, lng } = inc.coordinates;
        bounds.push([lat, lng]);
        const color = SEVERITY_COLORS[inc.severity] ?? '#1e3a8a';

        const marker = L.circleMarker([lat, lng], {
          radius: inc.severity === 'Critical' ? 9 : 7,
          color,
          fillColor: color,
          fillOpacity: 0.8,
          weight: 2,
        }).addTo(map);

        marker.bindTooltip(`${inc.id}: ${inc.title} (${inc.severity})`);
        marker.on('click', () => {
          setSelectedInfo({
            kind: 'Incident',
            id: inc.id,
            title: inc.title,
            subtitle: `${inc.region} · ${inc.affectedPeople.toLocaleString()} affected`,
            badge: `${inc.severity} · ${inc.status}`,
          });
        });
      });

      reliefRequests.forEach((req) => {
        if (!req.coordinates) return;
        const { lat, lng } = req.coordinates;
        bounds.push([lat, lng]);

        const marker = L.circleMarker([lat, lng], {
          radius: 6,
          color: '#059669',
          fillColor: '#10b981',
          fillOpacity: 0.85,
          weight: 2,
        }).addTo(map);

        marker.bindTooltip(`${req.id}: ${req.itemName}`);
        marker.on('click', () => {
          setSelectedInfo({
            kind: 'Relief Request',
            id: req.id,
            title: req.itemName,
            subtitle: `${req.deliveryLocation} · ${req.quantityAllocated}/${req.quantityRequired} ${req.unit}`,
            badge: `${req.priority} · ${req.status}`,
          });
        });
      });

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 9 });
      }

      mapInstanceRef.current = map;
    } catch {
      setMapError('Unable to initialize interactive map.');
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [incidents, reliefRequests]);

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-blue-900" />
          <h2 className="text-sm font-semibold text-slate-900">
            Regional Operations Map
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
          <Layers className="h-3 w-3" />
          OpenStreetMap (Simulated Coordinates)
        </span>
      </div>

      {mapError ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center bg-slate-50 p-6 text-center">
          <AlertCircle className="h-6 w-6 text-red-600" />
          <p className="mt-2 text-xs font-semibold text-slate-800">
            {mapError}
          </p>
        </div>
      ) : (
        <div
          ref={mapContainerRef}
          role="region"
          aria-label="Interactive regional disaster operations map"
          className="h-[300px] w-full z-0"
        />
      )}

      {/* Legend & Selected Marker Details */}
      <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
            Critical Incident
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            High Incident
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-900" />
            Medium/Low Incident
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            Relief Request
          </span>
        </div>

        {selectedInfo && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <div>
              <span className="font-mono text-[11px] font-semibold text-blue-900">
                {selectedInfo.kind} · {selectedInfo.id}
              </span>
              <p className="text-xs font-semibold text-slate-900">
                {selectedInfo.title}
              </p>
              <p className="text-[11px] text-slate-500">
                {selectedInfo.subtitle}
              </p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
              {selectedInfo.badge}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
