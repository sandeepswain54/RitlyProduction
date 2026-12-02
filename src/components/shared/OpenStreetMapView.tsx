"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export interface MapMarker {
  id: string;
  label: string;
  lat: number;
  lng: number;
  color?: string;
}

export interface MapRoute {
  from: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
}

interface OpenStreetMapViewProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  routes?: MapRoute[];
  heightClass?: string;
}

export function haversineKm(from: [number, number], to: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(to[0] - from[0]);
  const dLon = toRad(to[1] - from[1]);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function OpenStreetMapView({
  center = [20.2961, 85.8245],
  zoom = 7,
  markers = [],
  routes = [],
  heightClass = "h-56",
}: OpenStreetMapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    let active = true;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;

      if (!active || !containerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: true,
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      const allPoints: [number, number][] = [];

      routes.forEach((r) => {
        const dist = haversineKm(r.from, r.to);
        const mid: [number, number] = [
          (r.from[0] + r.to[0]) / 2,
          (r.from[1] + r.to[1]) / 2,
        ];
        // Solid outer route line + dashed inner highlight
        L.polyline([r.from, r.to], {
          color: r.color || "#7E22CE",
          weight: 5,
          opacity: 0.75,
        }).addTo(map);

        const poly = L.polyline([r.from, r.to], {
          color: "#EC4899",
          weight: 2.5,
          dashArray: "8, 8",
          opacity: 0.95,
        }).addTo(map);

        const tip = r.label ? `${r.label} (${dist} km)` : `${dist} km`;
        poly.bindTooltip(tip, { sticky: true });

        L.circleMarker(mid, {
          radius: 4,
          fillColor: "#EC4899",
          color: "#FFFFFF",
          weight: 1.5,
          fillOpacity: 1,
        })
          .bindTooltip(tip, { permanent: routes.length <= 3, direction: "top", offset: [0, -6] })
          .addTo(map);

        allPoints.push(r.from, r.to);
      });

      markers.forEach((m) => {
        L.circleMarker([m.lat, m.lng], {
          radius: 8,
          fillColor: m.color || "#7E22CE",
          color: "#FFFFFF",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.95,
        })
          .bindPopup(`<strong>${m.label}</strong>`)
          .addTo(map);
        allPoints.push([m.lat, m.lng]);
      });

      if (allPoints.length >= 2) {
        map.fitBounds(L.latLngBounds(allPoints), { padding: [32, 32], maxZoom: 11 });
      }
    }

    initMap();

    return () => {
      active = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center, zoom, markers, routes]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-xl border border-[#EFE7F5] z-0 ${heightClass}`}
    />
  );
}
