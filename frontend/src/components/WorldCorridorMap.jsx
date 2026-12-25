import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const RED_SEA_ROUTE = [
  [18.94, 72.84], // Mumbai (BOM)
  [14.5, 62.0],   // Arabian Sea
  [12.3, 49.0],   // Gulf of Aden
  [12.6, 43.3],   // Bab-el-Mandeb (Red Sea Alert)
  [20.0, 38.6],   // Red Sea
  [29.97, 32.55], // Suez Canal
  [33.8, 22.0],   // Mediterranean East
  [36.6, 8.0],    // Mediterranean West
  [35.95, -5.6],  // Strait of Gibraltar
  [43.8, -9.8],   // Atlantic (Iberia)
  [49.8, -3.5],   // English Channel
  [51.92, 4.48],  // Rotterdam (RTM)
]

const CAPE_ROUTE = [
  [18.94, 72.84],  // Mumbai (BOM)
  [7.0, 62.0],     // Indian Ocean
  [-8.0, 48.0],    // North of Madagascar
  [-24.0, 38.0],   // Mozambique Channel
  [-34.36, 18.47], // Cape of Good Hope
  [-22.0, 8.0],    // South Atlantic
  [0.0, -8.0],     // Equatorial Atlantic
  [20.0, -19.0],   // West Africa / Cape Verde
  [35.0, -14.0],   // Canary / Azores approach
  [45.5, -8.0],    // Bay of Biscay
  [49.8, -3.5],    // English Channel
  [51.92, 4.48],   // Rotterdam (RTM)
]

const LIGHT_TILES = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
const DARK_TILES = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'

function makePin(color, label) {
  return L.divIcon({
    className: 'xf-pin-wrap',
    html: `<span class="xf-pin" style="background:${color}"></span><span class="xf-pin-label">${label}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}

function makeAlertPin() {
  return L.divIcon({
    className: 'xf-alert-wrap',
    html: `<span class="xf-alert-pulse"></span><span class="xf-alert-dot"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

/**
 * Real interactive Leaflet world map with Google Maps-like pan/zoom,
 * Light/Dark tile switching, and Red Sea vs Cape route tracking.
 */
export default function WorldCorridorMap({ route = 'red_sea' }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const tileRef = useRef(null)
  const routeLayerRef = useRef(null)
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') || 'light',
  )

  // Track Light/Dark theme attribute changes live
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.getAttribute('data-theme') || 'light')
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  // Initialise Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [26, 36],
      zoom: 2,
      minZoom: 2,
      maxZoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
      worldCopyJump: true,
      attributionControl: true,
    })

    const tiles = L.tileLayer(theme === 'dark' ? DARK_TILES : LIGHT_TILES, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map)

    tileRef.current = tiles
    mapRef.current = map
    routeLayerRef.current = L.layerGroup().addTo(map)

    // Ensure proper size after flex layout settles
    setTimeout(() => map.invalidateSize(), 120)

    return () => {
      map.remove()
      mapRef.current = null
      tileRef.current = null
      routeLayerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Swap basemap tiles smoothly when theme toggles
  useEffect(() => {
    if (!mapRef.current) return
    if (tileRef.current) {
      mapRef.current.removeLayer(tileRef.current)
    }
    tileRef.current = L.tileLayer(theme === 'dark' ? DARK_TILES : LIGHT_TILES, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(mapRef.current)
    tileRef.current.bringToBack()
  }, [theme])

  // Draw active and alternate maritime routes + port markers
  useEffect(() => {
    const map = mapRef.current
    const group = routeLayerRef.current
    if (!map || !group) return

    group.clearLayers()
    const isCape = route === 'cape'

    // Alternate dashed route
    L.polyline(isCape ? RED_SEA_ROUTE : CAPE_ROUTE, {
      color: theme === 'dark' ? '#94a3b8' : '#64748b',
      weight: 2,
      opacity: 0.55,
      dashArray: '6 6',
    }).addTo(group)

    // Primary active route
    const activeCoords = isCape ? CAPE_ROUTE : RED_SEA_ROUTE
    const activeLine = L.polyline(activeCoords, {
      color: isCape ? '#10b981' : '#f97316',
      weight: 4,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group)

    // Origin: Mumbai
    L.marker([18.94, 72.84], { icon: makePin('#f97316', 'BOM · IN') })
      .bindPopup('<strong>Mumbai Port (BOM)</strong><br/>Origin · SH001 Pharma Cargo')
      .addTo(group)

    // Destination: Rotterdam
    L.marker([51.92, 4.48], { icon: makePin('#10b981', 'RTM · NL') })
      .bindPopup('<strong>Rotterdam Port (RTM)</strong><br/>Destination · European Hub')
      .addTo(group)

    // Red Sea hazard marker
    L.marker([12.6, 43.3], { icon: makeAlertPin() })
      .bindPopup(
        '<strong>Red Sea Alert (Bab-el-Mandeb)</strong><br/>High disruption risk · Rerouting advised',
      )
      .addTo(group)

    // Waypoint markers
    if (isCape) {
      L.circleMarker([-34.36, 18.47], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: '#10b981',
        fillOpacity: 1,
      })
        .bindPopup('<strong>Cape of Good Hope</strong><br/>Safe alternate corridor (+9 days)')
        .addTo(group)
    } else {
      L.circleMarker([29.97, 32.55], {
        radius: 5,
        color: '#ffffff',
        weight: 2,
        fillColor: '#f59e0b',
        fillOpacity: 1,
      })
        .bindPopup('<strong>Suez Canal</strong><br/>Primary maritime choke point')
        .addTo(group)
    }

    map.fitBounds(activeLine.getBounds(), { padding: [36, 36], animate: true, duration: 0.45 })
  }, [route, theme])

  return (
    <div className="leaflet-shell">
      <div ref={containerRef} className="leaflet-map" aria-label="Interactive shipping corridor world map" />
      <span className="map-badge">Live World Map · Demo Route</span>
    </div>
  )
}
