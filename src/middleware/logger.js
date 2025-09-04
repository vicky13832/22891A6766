export class Logger {
  constructor() {
    this.logs = JSON.parse(localStorage.getItem('app_logs') || '[]');
  }
  
  log(level, message, data = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    this.logs.push(logEntry);
    localStorage.setItem('app_logs', JSON.stringify(this.logs));
    console.log(`[${level.toUpperCase()}]`, message, data);
  }
  
  info(message, data) { this.log('info', message, data); }
  warn(message, data) { this.log('warn', message, data); }
  error(message, data) { this.log('error', message, data); }
}