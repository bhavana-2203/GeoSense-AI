import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { API_BASE_URL } from '../config'

const createCustomMarker = (priority) => {
  let color = '#10b981' 
  if (priority === 'Critical') color = '#d946ef' 
  else if (priority === 'High') color = '#ef4444' 
  else if (priority === 'Medium') color = '#f59e0b' 
  
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <span class="absolute inline-flex w-full h-full rounded-full opacity-60 animate-ping" style="background-color: ${color}"></span>
        <span class="relative inline-flex rounded-full h-4.5 w-4.5 border-2 border-white shadow-glow" style="background-color: ${color}"></span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  })
}

function ChangeMapView({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || 13)
    }
  }, [center, zoom, map])
  return null
}

function LocationSelector({ onLocationSelect, selectedPosition }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng)
      }
    }
  })
  
  return selectedPosition ? (
    <Marker position={selectedPosition} icon={createCustomMarker('High')} />
  ) : null
}

export default function MapView({ 
  reports = [], 
  center = [16.5062, 80.6480], 
  zoom = 13, 
  isSelectionMode = false, 
  selectedPosition = null,
  onLocationSelect = null,
  onStatusUpdate = null 
}) {
  
  let mapCenter = center
  if (reports.length > 0 && (!center || (center[0] === 16.5062 && center[1] === 80.6480))) {
    mapCenter = [reports[0].latitude, reports[0].longitude]
  }

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-border/80 shadow-glass relative dark-theme-map">
      <MapContainer 
        center={mapCenter} 
        zoom={zoom} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <ChangeMapView center={mapCenter} zoom={zoom} />
        
        {isSelectionMode ? (
          <LocationSelector 
            onLocationSelect={onLocationSelect} 
            selectedPosition={selectedPosition} 
          />
        ) : (
          reports.map((report) => (
            <Marker 
              key={report.id} 
              position={[report.latitude, report.longitude]} 
              icon={createCustomMarker(report.priority)}
            >
              <Popup>
                <div className="p-1 min-w-[240px] text-slate-200">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-800 border border-border">
                      {report.category}
                    </span>
                    <span 
                      className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded text-white"
                      style={{
                        backgroundColor: 
                          report.priority === 'Critical' ? '#d946ef' :
                          report.priority === 'High' ? '#ef4444' :
                          report.priority === 'Medium' ? '#f59e0b' : '#10b981'
                      }}
                    >
                      {report.priority}
                    </span>
                  </div>
                  
                  <h4 className="font-semibold text-slate-100 text-sm mb-1">{report.title}</h4>
                  {report.address && (
                    <p className="text-[10px] text-accent-primary font-semibold mb-1 flex items-center gap-1">
                      <span>📍</span> <span className="truncate max-w-[220px]">{report.address}</span>
                    </p>
                  )}
                  <p className="text-slate-400 text-xs mb-3 line-clamp-3">{report.description}</p>
                  
                  {report.image_url && (
                    <img 
                      src={report.image_url.startsWith('http') || report.image_url.startsWith('blob:') ? report.image_url : `${API_BASE_URL}${report.image_url}`} 
                      alt={report.title} 
                      className="w-full h-24 object-cover rounded-lg border border-border mb-3"
                    />
                  )}

                  {report.ai_analysis?.mitigation_steps && (
                    <div className="bg-background/80 border border-border rounded-lg p-2 mb-3">
                      <p className="text-[9px] uppercase tracking-wider font-bold text-accent-primary mb-0.5">AI MITIGATION ACTION</p>
                      <p className="text-[11px] text-slate-300 italic leading-relaxed">
                        "{report.ai_analysis.mitigation_steps}"
                      </p>
                    </div>
                  )}

                  <div className="flex justify-between items-center border-t border-border/60 pt-2.5 mt-2 gap-2">
                    <div className="text-[10px] text-slate-400">
                      Cluster: <span className="font-semibold text-slate-200">{report.ai_analysis?.density_cluster_count ?? 0} nearby</span>
                    </div>
                    {onStatusUpdate && (
                      <select 
                        value={report.status}
                        onChange={(e) => onStatusUpdate(report.id, e.target.value)}
                        className="text-[11px] bg-card border border-border rounded px-1.5 py-0.5 text-slate-100 outline-none cursor-pointer focus:border-accent-primary"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))
        )}
      </MapContainer>
      
      {isSelectionMode && (
        <div className="absolute bottom-3 left-3 z-[1000] bg-card/95 border border-border backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] text-slate-300 shadow-glass">
          📍 Click anywhere on map to position incident pin
        </div>
      )}
    </div>
  )
}
