// environment.ts (dev/prod intelligent - détecte automatiquement)
const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

export const environment = {
  production: !isDev,
  apiUrl: isDev ? 'http://localhost:8080/api' : '/api',
  jwtKey: 'immoteranga_token',
  defaultPageSize: 10,
  mapCenter: { lat: 14.6928, lng: -17.4467 },
  mapZoom: 12,
};