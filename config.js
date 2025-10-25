module.exports = {
  // Server configuration
  port: process.env.PORT || 3000,

  // API endpoint for connection table
  connectionTableUrl: 'https://a78ea655trial-dev-traffic-light-db-srv.cfapps.us10-001.hana.ondemand.com/odata/v4/catalog/ConnectionTable',

  // UI configuration
  appName: 'Demo App - Connection Dashboard',
  appVersion: '1.0.0',
  theme: {
    primaryColor: '#2c3e50',
    secondaryColor: '#3498db',
    accentColor: '#e74c3c',
    backgroundGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },

  // API test configuration
  apiTest: {
    timeout: 10000, // 10 seconds
    maxRetries: 3,
    retryDelay: 1000 // 1 second
  }
};