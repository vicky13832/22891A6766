import { STORAGE_KEYS } from '../utils/storage';

export class URLService {
  constructor(logger) {
    this.logger = logger;
  }
  
  // Generate unique short code
  generateShortCode() {
    return Math.random().toString(36).substr(2, 8);
  }
  
  // Validate URL format
  validateURL(url) {
    const pattern = /^https?:\/\/.+/;
    return pattern.test(url);
  }
  
  // Ensure short code uniqueness
  ensureUniqueness(shortCode) {
    const existing = this.getStoredUrls();
    let uniqueCode = shortCode;
    while (existing.find(url => url.shortCode === uniqueCode)) {
      uniqueCode = this.generateShortCode();
    }
    return uniqueCode;
  }
  
  // Create shortened URL
  shortenUrl(originalUrl, customShortCode = null, validityPeriod = 30) {
    if (!this.validateURL(originalUrl)) {
      throw new Error('Invalid URL format');
    }
    
    let shortCode = customShortCode || this.generateShortCode();
    shortCode = this.ensureUniqueness(shortCode);
    
    const shortenedUrl = {
      id: Date.now().toString(),
      originalUrl,
      shortCode,
      createdAt: new Date().toISOString(),
      expiryDate: new Date(Date.now() + validityPeriod * 60 * 1000).toISOString(),
      validityPeriod,
      clickCount: 0
    };
    
    this.saveUrl(shortenedUrl);
    this.logger.info('URL shortened', { shortCode, originalUrl });
    
    return shortenedUrl;
  }
  
  // Handle redirection
  handleRedirection(shortCode) {
    const url = this.findByShortCode(shortCode);
    
    if (!url) {
      this.logger.warn('Short code not found', { shortCode });
      return null;
    }
    
    if (new Date() > new Date(url.expiryDate)) {
      this.logger.warn('URL expired', { shortCode, expiryDate: url.expiryDate });
      return { expired: true };
    }
    
    // Record click analytics
    this.recordClick(shortCode);
    this.logger.info('URL accessed', { shortCode, originalUrl: url.originalUrl });
    
    return url;
  }
  
  // Record click analytics
  recordClick(shortCode) {
    const clickData = {
      shortCode,
      timestamp: new Date().toISOString(),
      source: document.referrer || 'direct',
      location: this.getCoarseLocation(),
      userAgent: navigator.userAgent
    };
    
    // Update click count
    const urls = this.getStoredUrls();
    const urlIndex = urls.findIndex(u => u.shortCode === shortCode);
    if (urlIndex !== -1) {
      urls[urlIndex].clickCount += 1;
      localStorage.setItem(STORAGE_KEYS.SHORTENED_URLS, JSON.stringify(urls));
    }
    
    // Store detailed click data
    const clickAnalytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLICK_ANALYTICS) || '[]');
    clickAnalytics.push(clickData);
    localStorage.setItem(STORAGE_KEYS.CLICK_ANALYTICS, JSON.stringify(clickAnalytics));
  }
  
  // Get coarse geographical location (client-side approximation)
  getCoarseLocation() {
    // Use timezone as coarse location indicator
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }
  
  // Helper methods
  getStoredUrls() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SHORTENED_URLS) || '[]');
  }
  
  saveUrl(url) {
    const urls = this.getStoredUrls();
    urls.push(url);
    localStorage.setItem(STORAGE_KEYS.SHORTENED_URLS, JSON.stringify(urls));
  }
  
  findByShortCode(shortCode) {
    const urls = this.getStoredUrls();
    return urls.find(url => url.shortCode === shortCode);
  }
}