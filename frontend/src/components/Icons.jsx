/**
 * Lightweight inline SVG icon set matching the clean rounded stroke aesthetic.
 */
function Icon({ children, size = 18, strokeWidth = 1.85, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function BrandLogo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="xfOrangeGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB04D" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      </defs>
      <path
        d="M5 13.5C9 9.5 13.5 9.5 17.5 13.5C21.5 17.5 26 17.5 31 12.5"
        stroke="url(#xfOrangeGrad)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M5 23.5C9 19.5 13.5 19.5 17.5 23.5C21.5 27.5 26 27.5 31 22.5"
        stroke="#FF9A2E"
        strokeOpacity="0.65"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function GridIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </Icon>
  )
}

export function AlertIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3.5 2.8 19.5a1.2 1.2 0 0 0 1.05 1.8h16.3a1.2 1.2 0 0 0 1.05-1.8L12 3.5Z" />
      <path d="M12 9.5v4.5" />
      <circle cx="12" cy="17.2" r="0.6" fill="currentColor" />
    </Icon>
  )
}

export function CpuIcon(props) {
  return (
    <Icon {...props}>
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </Icon>
  )
}

export function CompareIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 18V8M10 18V4M16 18v-7M22 18v-4" />
    </Icon>
  )
}

export function ShieldCheckIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3 4.5 6.2v5.4c0 4.6 3.1 8.6 7.5 9.9 4.4-1.3 7.5-5.3 7.5-9.9V6.2L12 3Z" />
      <path d="m8.8 12.2 2.2 2.2 4.3-4.6" />
    </Icon>
  )
}

export function TruckIcon(props) {
  return (
    <Icon {...props}>
      <path d="M2.5 6.5h11v10h-11z" />
      <path d="M13.5 9.5h4l3 3.5v3.5h-7z" />
      <circle cx="6.5" cy="17.5" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </Icon>
  )
}

export function BoxIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3 4 7.3v9.4L12 21l8-4.3V7.3L12 3Z" />
      <path d="M4 7.3 12 11.6l8-4.3M12 11.6V21" />
    </Icon>
  )
}

export function HistoryIcon(props) {
  return (
    <Icon {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
      <path d="M3.5 4.5v4h4" />
      <path d="M12 7.5v4.8l3.2 1.8" />
    </Icon>
  )
}

export function SunIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Icon>
  )
}

export function MoonIcon(props) {
  return (
    <Icon {...props}>
      <path d="M20.2 14.3A8.3 8.3 0 0 1 9.7 3.8a8.5 8.5 0 1 0 10.5 10.5Z" />
    </Icon>
  )
}

export function RefreshIcon(props) {
  return (
    <Icon {...props}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5" />
      <path d="M20 4.5v4h-4" />
    </Icon>
  )
}

export function BellIcon(props) {
  return (
    <Icon {...props}>
      <path d="M6.5 9.5a5.5 5.5 0 1 1 11 0v4.2l1.6 2.3H4.9l1.6-2.3V9.5Z" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </Icon>
  )
}

export function PlayIcon(props) {
  return (
    <Icon {...props}>
      <path d="m7 4.5 12 7.5-12 7.5V4.5Z" fill="currentColor" stroke="none" />
    </Icon>
  )
}

export function MenuIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  )
}

export function RouteIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="6" cy="6" r="2.3" />
      <circle cx="18" cy="18" r="2.3" />
      <path d="M8.3 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.7" />
    </Icon>
  )
}

export function MapPinIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 21s7-5.9 7-11.2a7 7 0 1 0-14 0C5 15.1 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.5" />
    </Icon>
  )
}

export function LayersIcon(props) {
  return (
    <Icon {...props}>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </Icon>
  )
}

export function SearchIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="6.8" />
      <path d="m20 20-4.2-4.2" />
    </Icon>
  )
}

export function CloseIcon(props) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  )
}

export function DownloadIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 4v11m0 0-4-4m4 4 4-4" />
      <path d="M4.5 16.5v2A2 2 0 0 0 6.5 20.5h11a2 2 0 0 0 2-2v-2" />
    </Icon>
  )
}

export function NavIcon({ id, ...props }) {
  switch (id) {
    case 'overview':
      return <GridIcon {...props} />
    case 'disruptions':
      return <AlertIcon {...props} />
    case 'agents':
      return <CpuIcon {...props} />
    case 'scenarios':
      return <CompareIcon {...props} />
    case 'approvals':
      return <ShieldCheckIcon {...props} />
    case 'shipments':
      return <TruckIcon {...props} />
    case 'inventory':
      return <BoxIcon {...props} />
    case 'audit':
      return <HistoryIcon {...props} />
    default:
      return <GridIcon {...props} />
  }
}
