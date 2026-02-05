import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.heat';
import { Location, FixedCamera, LiveReport, ReportType, RiskPoint } from '../types';
import { HISTORICAL_RISK_DATA } from '../constants';

interface MapViewProps {
  userLocation: Location;
  cameras: FixedCamera[];
  liveReports: LiveReport[];
  isNight: boolean;
  heading: number;
  followUser: boolean;
  onMapInteraction: () => void;
}

const MapView: React.FC<MapViewProps> = ({ userLocation, cameras, liveReports, isNight, heading, followUser, onMapInteraction }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const clusterGroupRef = useRef<any>(null);
  const heatLayerRef = useRef<any>(null);

  const TILE_DAY = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
  const TILE_NIGHT = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  useEffect(() => {
    if (!mapContainerRef.current) return;

    mapRef.current = L.map(mapContainerRef.current, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 17,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer(isNight ? TILE_NIGHT : TILE_DAY, {
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(mapRef.current);

    // Initialize HeatMap Layer for Historical Risk
    const heatData = HISTORICAL_RISK_DATA.map(p => [p.location.lat, p.location.lng, p.riskWeight]);
    heatLayerRef.current = (L as any).heatLayer(heatData, {
      radius: 40,
      blur: 25,
      maxZoom: 17,
      opacity: 0.45,
      gradient: {
        0.0: 'transparent',
        0.4: '#007AFF', // Blue - Low Risk
        0.7: '#FF9500', // Orange - Medium Risk
        1.0: '#FF3B30'  // Red - High Risk
      }
    }).addTo(mapRef.current);

    // Initialize Marker Cluster Group
    clusterGroupRef.current = (L as any).markerClusterGroup({
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 50,
      iconCreateFunction: (cluster: any) => {
        const count = cluster.getChildCount();
        let sizeClass = 'cluster-small';
        if (count > 5) sizeClass = 'cluster-medium';
        if (count > 15) sizeClass = 'cluster-large';

        return L.divIcon({
          html: `<div class="custom-cluster-icon ${sizeClass}"><span>${count}</span></div>`,
          className: '',
          iconSize: L.point(40, 40)
        });
      }
    });

    mapRef.current.addLayer(clusterGroupRef.current);

    const userIcon = L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div style="transform: rotate(${heading}deg); transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
          <svg width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="rgba(0, 122, 255, 0.15)" />
            <path d="M24 10 L34 35 L24 30 L14 35 Z" fill="#007AFF" stroke="white" stroke-width="2.5" />
          </svg>
        </div>
      `,
      iconSize: [48, 48],
      iconAnchor: [24, 24]
    });

    userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(mapRef.current);

    mapRef.current.on('dragstart', onMapInteraction);
    mapRef.current.on('zoomstart', onMapInteraction);

    return () => {
      mapRef.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !followUser) return;
    mapRef.current.panTo([userLocation.lat, userLocation.lng], { animate: true, duration: 0.8 });
  }, [userLocation, followUser]);

  useEffect(() => {
    if (!userMarkerRef.current) return;
    userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    userMarkerRef.current.setIcon(L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div style="transform: rotate(${heading}deg); transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
          <svg width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="rgba(0, 122, 255, 0.15)" />
            <path d="M24 10 L34 35 L24 30 L14 35 Z" fill="#007AFF" stroke="white" stroke-width="2.5" />
          </svg>
        </div>
      `,
      iconSize: [48, 48],
      iconAnchor: [24, 24]
    }));
  }, [userLocation, heading]);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        layer.setUrl(isNight ? TILE_NIGHT : TILE_DAY);
      }
    });
  }, [isNight]);

  useEffect(() => {
    if (!clusterGroupRef.current) return;
    clusterGroupRef.current.clearLayers();

    const markers: L.Marker[] = [];

    cameras.forEach(cam => {
      const camIcon = L.divIcon({
        className: 'cam-marker',
        html: `
          <div style="width: 28px; height: 28px; background: #FF3B30; border: 3px solid white; border-radius: 50%; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 11px; color: white; font-weight: 900;">
            ${cam.speedLimit}
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
      markers.push(L.marker([cam.location.lat, cam.location.lng], { icon: camIcon }));
    });

    liveReports.forEach(report => {
      const emoji = report.type === ReportType.MOBILE_RADAR ? '👮' : report.type === ReportType.SURVEILLANCE ? '👁️' : '⚠️';
      const color = report.type === ReportType.MOBILE_RADAR ? '#007AFF' : report.type === ReportType.SURVEILLANCE ? '#FF3B30' : '#FF9500';
      const size = 32;

      const reportIcon = L.divIcon({
        className: 'report-marker',
        html: `
          <div style="width: ${size}px; height: ${size}px; background: ${color}; border: 2px solid white; border-radius: 50%; box-shadow: 0 6px 18px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 16px;">
            ${emoji}
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size/2, size/2]
      });
      markers.push(L.marker([report.location.lat, report.location.lng], { icon: reportIcon }));
    });

    clusterGroupRef.current.addLayers(markers);
  }, [cameras, liveReports]);

  return (
    <div className="w-full h-full relative z-0">
      <div id="map" ref={mapContainerRef} className="z-0" />
      <div className="leaflet-vignette" />
    </div>
  );
};

export default MapView;
