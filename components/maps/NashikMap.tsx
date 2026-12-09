/**
 * KumbhSevak — Nashik GIS Map Component
 * Professional government-grade map using Leaflet + OpenStreetMap.
 * Real Nashik coordinates. Clean, authoritative styling.
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES } from '../../constants/Config';
import type { VolunteerLocation, Incident } from '../../types';

interface NashikMapProps {
  volunteerLocations?: VolunteerLocation[];
  incidents?: Incident[];
  shortageZones?: string[];
  selectedZone?: string | null;
  onZoneClick?: (zoneId: string) => void;
  height?: number;
  showControls?: boolean;
}

const ZONE_POLYGONS: Record<string, [number, number][]> = {
  trimbakeshwar: [
    [19.9420, 73.5220], [19.9420, 73.5380],
    [19.9260, 73.5380], [19.9260, 73.5220],
  ],
  ramkund: [
    [20.0020, 73.7840], [20.0020, 73.7960],
    [19.9930, 73.7960], [19.9930, 73.7840],
  ],
  tapovan: [
    [20.0100, 73.7700], [20.0100, 73.7830],
    [20.0010, 73.7830], [20.0010, 73.7700],
  ],
  panchavati: [
    [20.0040, 73.7870], [20.0040, 73.7960],
    [19.9950, 73.7960], [19.9950, 73.7870],
  ],
  medical: [
    [20.0040, 73.7820], [20.0040, 73.7880],
    [19.9980, 73.7880], [19.9980, 73.7820],
  ],
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#CC1A1A',
  high: '#D97732',
  medium: '#B85C00',
  low: '#5C7A3E',
};

export function NashikMap({
  volunteerLocations = [],
  incidents = [],
  shortageZones = [],
  selectedZone = null,
  onZoneClick,
  height = 420,
  showControls = true,
}: NashikMapProps) {
  const mapRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const layersRef = useRef<any[]>([]);
  const [mapReady, setMapReady] = useState(false);

  const removeAllLayers = () => {
    layersRef.current.forEach(l => { try { l.remove(); } catch {} });
    layersRef.current = [];
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    if (!document.head.querySelector('link[href*="leaflet"]')) {
      document.head.appendChild(link);
    }

    const init = async () => {
      const L = await import('leaflet');
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (mapInstanceRef.current) return; // already initialized

      const map = L.map(mapRef.current, {
        center: [19.9975, 73.7898],
        zoom: 14,
        zoomControl: showControls,
        attributionControl: true,
      });

      // OpenStreetMap — completely free, no API key required
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
      setMapReady(true);
    };

    init();
    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Redraw all layers when data changes
  useEffect(() => {
    if (Platform.OS !== 'web' || !mapInstanceRef.current || !mapReady) return;

    const draw = async () => {
      const L = await import('leaflet');
      removeAllLayers();

      // ── Zone polygons ──────────────────────────────────────────
      ZONES.forEach(zone => {
        const coords = ZONE_POLYGONS[zone.id];
        if (!coords) return;

        const isShortage = shortageZones.includes(zone.id);
        const isSelected = selectedZone === zone.id;

        const poly = L.polygon(coords, {
          color: isShortage ? '#8B0000' : isSelected ? '#1A1A1A' : zone.color,
          fillColor: isShortage ? '#CC1A1A' : zone.color,
          fillOpacity: isSelected ? 0.45 : isShortage ? 0.35 : 0.18,
          weight: isSelected ? 2.5 : isShortage ? 2 : 1.5,
          dashArray: isShortage ? '6 4' : undefined,
        }).addTo(mapInstanceRef.current);

        const center = poly.getBounds().getCenter();

        // Professional zone label — no emoji clutter
        const labelHtml = `
          <div style="
            background: ${isShortage ? '#8B0000' : zone.color};
            color: #fff;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 0.5px;
            padding: 3px 8px;
            border-radius: 3px;
            white-space: nowrap;
            box-shadow: 0 1px 3px rgba(0,0,0,0.25);
            pointer-events: none;
            ${isShortage ? 'border: 1px solid rgba(255,255,255,0.3);' : ''}
          ">${zone.name.toUpperCase()}${isShortage ? ' — SHORTAGE' : ''}</div>`;

        const label = L.divIcon({ className: '', html: labelHtml, iconAnchor: [45, 10] });
        const labelMarker = L.marker([center.lat, center.lng], { icon: label, interactive: false })
          .addTo(mapInstanceRef.current);

        poly.on('click', () => onZoneClick?.(zone.id));
        poly.bindTooltip(
          `<b style="font-family:sans-serif">${zone.name}</b>${isShortage ? '<br><span style="color:#CC1A1A;font-size:11px">Volunteer shortage detected</span>' : ''}`,
          { sticky: true, className: 'kumbh-tooltip' }
        );

        layersRef.current.push(poly, labelMarker);
      });

      // ── Volunteer markers ─────────────────────────────────────
      volunteerLocations.forEach(vol => {
        const isActive = vol.status === 'active';
        const color = isActive ? '#1B5E20' : '#5D4037';
        const bgColor = isActive ? '#E8F5E9' : '#EFEBE9';

        const markerHtml = `
          <div style="
            width: 10px; height: 10px;
            background: ${color};
            border: 2px solid ${bgColor};
            border-radius: 50%;
            box-shadow: 0 1px 4px rgba(0,0,0,0.3);
          "></div>`;

        const icon = L.divIcon({
          className: '',
          html: markerHtml,
          iconSize: [10, 10],
          iconAnchor: [5, 5],
        });

        const marker = L.marker([vol.lat, vol.lng], { icon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="font-family:-apple-system,sans-serif;min-width:160px;font-size:12px">
              <div style="font-weight:600;margin-bottom:4px">${vol.volunteerName}</div>
              <div style="color:${color};text-transform:uppercase;font-size:10px;letter-spacing:0.5px">${vol.status}</div>
              <div style="color:#666;font-size:10px;margin-top:4px">Updated: ${new Date(vol.updatedAt as string).toLocaleTimeString()}</div>
            </div>
          `, { maxWidth: 220 });

        layersRef.current.push(marker);
      });

      // ── Incident markers ──────────────────────────────────────
      incidents.filter(i => i.lat && i.lng && i.status !== 'Closed' && i.status !== 'Resolved').forEach(inc => {
        const color = SEVERITY_COLORS[inc.severity ?? 'medium'] ?? '#888';

        const incHtml = `
          <div style="
            width: 14px; height: 14px;
            background: ${color};
            border: 2px solid #fff;
            border-radius: 2px;
            box-shadow: 0 1px 4px rgba(0,0,0,0.4);
            ${inc.severity === 'critical' ? 'animation: pulse-inc 1.2s infinite;' : ''}
          "></div>`;

        const icon = L.divIcon({ className: '', html: incHtml, iconSize: [14, 14], iconAnchor: [7, 7] });

        const marker = L.marker([inc.lat!, inc.lng!], { icon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="font-family:-apple-system,sans-serif;min-width:180px;font-size:12px">
              <div style="font-weight:600;color:${color}">${inc.incidentId}</div>
              <div style="text-transform:capitalize;margin:2px 0">${inc.category.replace('_', ' ')}</div>
              <div style="color:#666;font-size:11px">${inc.status} · ${inc.severity}</div>
              <div style="color:#444;font-size:11px;margin-top:4px">${inc.description?.slice(0, 80)}…</div>
            </div>
          `, { maxWidth: 240 });

        layersRef.current.push(marker);
      });

      // Inject CSS for incident pulse animation
      if (!document.getElementById('kumbh-map-styles')) {
        const style = document.createElement('style');
        style.id = 'kumbh-map-styles';
        style.textContent = `
          @keyframes pulse-inc {
            0%,100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.6; transform: scale(1.3); }
          }
          .kumbh-tooltip { font-family: -apple-system, sans-serif; font-size: 12px; }
        `;
        document.head.appendChild(style);
      }
    };

    draw();
  }, [volunteerLocations, incidents, shortageZones, selectedZone, mapReady]);

  if (Platform.OS !== 'web') {
    return (
      <View style={[styles.nativeFallback, { height }]}>
        <Text style={styles.nativeTitle}>Interactive map — web only</Text>
        <Text style={styles.nativeSub}>Open in browser for GIS view</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      {!mapReady && (
        <View style={styles.loadingOverlay}>
          <Text style={styles.loadingText}>Loading map…</Text>
        </View>
      )}
      {/* Clean legend */}
      <View style={styles.legend}>
        <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#1B5E20' }]} /><Text style={styles.legendLabel}>Active volunteer</Text></View>
        <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#5D4037' }]} /><Text style={styles.legendLabel}>Idle volunteer</Text></View>
        <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#8B0000', borderRadius: 2 }]} /><Text style={styles.legendLabel}>Shortage zone</Text></View>
        <View style={styles.legendRow}><View style={[styles.legendDot, { backgroundColor: '#CC1A1A', borderRadius: 2 }]} /><Text style={styles.legendLabel}>Active incident</Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', borderRadius: BorderRadius.lg, overflow: 'hidden', position: 'relative' },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#1A1A2E', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#FFF', fontSize: Typography.fontSizeSM },
  legend: { position: 'absolute', bottom: 28, right: 10, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 4, padding: 8, gap: 4, minWidth: 150, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 2 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendLabel: { fontSize: 10, color: '#444', fontFamily: 'sans-serif' },
  nativeFallback: { backgroundColor: Colors.dark, alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.lg, gap: 4 },
  nativeTitle: { color: Colors.textOnDark, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold },
  nativeSub: { color: 'rgba(255,255,255,0.4)', fontSize: Typography.fontSizeSM },
});
