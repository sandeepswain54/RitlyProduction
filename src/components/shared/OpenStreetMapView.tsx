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
}

interface OpenStreetMapViewProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  routes?: MapRoute[];
  heightClass?: string;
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

      markers.forEach((m) => {
        L.circleMarker([m.lat, m.lng], {
          radius: 8,
          fillColor: m.color || "#7E22CE",
          color: "#FFFFFF",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        })
          .bindPopup(`<strong>${m.label}</strong>`)
          .addTo(map);
      });

      routes.forEach((r) => {
        L.polyline([r.from, r.to], {
          color: "#16A34A",
          weight: 3.5,
          dashArray: "6, 6",
        }).addTo(map);
      });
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

