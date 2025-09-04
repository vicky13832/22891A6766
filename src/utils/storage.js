export const STORAGE_KEYS = {
  SHORTENED_URLS: 'shortened_urls',
  CLICK_ANALYTICS: 'click_analytics',
  APP_LOGS: 'app_logs'
};

export const ShortenedURL = {
  id: 'string', // unique identifier
  originalUrl: 'string',
  shortCode: 'string', // user-provided or auto-generated
  createdAt: 'timestamp',
  expiryDate: 'timestamp', // default 30 minutes
  validityPeriod: 'number', // in minutes
  clickCount: 'number'
};

export const ClickData = {
  shortCode: 'string',
  timestamp: 'timestamp',
  source: 'string', // referrer
  location: 'string', // coarse-grained geographical location
  userAgent: 'string'
};