import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue in Next.js
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

interface GeoMapProps {
    ips: string[];
}

export default function GeoMap({ ips }: GeoMapProps) {
    const [locations, setLocations] = useState<any[]>([]);

    useEffect(() => {
        const fetchLocations = async () => {
            if (!ips || ips.length === 0) return;

            try {
                const token = localStorage.getItem('token');
                const res = await fetch("http://localhost:8000/analyze/geo", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(ips),
                });
                const data = await res.json();
                setLocations(data);
            } catch (error) {
                console.error("Failed to fetch geo locations:", error);
            }
        };

        fetchLocations();
    }, [ips]);

    if (locations.length === 0) {
        return (
            <div className="h-[300px] w-full glass rounded-3xl flex items-center justify-center text-slate-500">
                No location data available
            </div>
        );
    }

    const getMarkerIcon = (risk: string) => {
        const color = risk === 'High' ? '#ef4444' : risk === 'Medium' ? '#f97316' : '#10b981';
        return L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color};"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        });
    };

    return (
        <div className="h-[400px] w-full rounded-3xl overflow-hidden border border-white/10 relative z-0">
            <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />
                {locations.map((loc, idx) => (
                    <Marker
                        key={idx}
                        position={[loc.lat, loc.lon]}
                        icon={getMarkerIcon(loc.threat?.risk || 'Low')}
                    >
                        <Popup className="glass-popup">
                            <div className="text-slate-900 min-w-[150px]">
                                <div className="flex justify-between items-center mb-2">
                                    <strong className="text-sm">{loc.ip}</strong>
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${loc.threat?.risk === 'High' ? 'bg-red-100 text-red-600' :
                                            loc.threat?.risk === 'Medium' ? 'bg-orange-100 text-orange-600' :
                                                'bg-emerald-100 text-emerald-600'
                                        }`}>
                                        {loc.threat?.risk || 'Unknown'}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-600 space-y-1">
                                    <div>{loc.city}, {loc.country}</div>
                                    <div>{loc.isp}</div>
                                    {loc.threat && (
                                        <div className="mt-2 pt-2 border-t border-slate-200">
                                            <div>Score: <strong>{loc.threat.score}/100</strong></div>
                                            <div>Source: {loc.threat.source}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
