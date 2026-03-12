// Central API configuration for ILP Frontend
// All pages must import from here — do NOT hardcode URLs in page files.

// HTTP Base — points to /api/v1 via Vite proxy in dev, or your reverse-proxy in prod.
export const API_BASE = '/api/v1'

// WebSocket Base — must be an absolute ws:// URL, auto-adapts to whatever host:port Vite is running on.
export const WS_BASE = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/v1`
