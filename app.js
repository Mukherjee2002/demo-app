const express = require('express');
const axios = require('axios');
const config = require('./config');
const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files
app.use(express.static('public'));

// API endpoint for connections
app.get('/api/connections', async (req, res) => {
  try {
    const response = await axios.get(config.connectionTableUrl);
    res.json(response.data.value || []);
  } catch (error) {
    console.error('Error fetching connections:', error.message);
    res.status(500).json({ error: 'Failed to fetch connections' });
  }
});

// API endpoint for API testing
app.post('/api/test', async (req, res) => {
  const { host, port, username, password } = req.body;

  try {
    const url = `https://${host}:${port}`;
    const auth = Buffer.from(`${username}:${password}`).toString('base64');

    const response = await axios.get(url, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: config.apiTest.timeout
    });

    res.json({ result: 'reachable', status: response.status });
  } catch (error) {
    res.json({ result: 'not reachable', error: error.message });
  }
});

// Main route - serve the enhanced HTML dashboard
app.get('/', async (req, res) => {
  try {
    const response = await axios.get(config.connectionTableUrl);
    const data = response.data.value || [];

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${config.appName}</title>
          <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

              * {
                  box-sizing: border-box;
              }

              body {
                  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  margin: 0;
                  padding: 0;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  min-height: 100vh;
                  color: #1a202c;
                  -webkit-font-smoothing: antialiased;
                  -moz-osx-font-smoothing: grayscale;
              }

              .app {
                  min-height: 100vh;
                  display: flex;
                  flex-direction: column;
              }

              .navbar {
                  background: rgba(255, 255, 255, 0.95);
                  backdrop-filter: blur(20px);
                  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
                  position: sticky;
                  top: 0;
                  z-index: 50;
              }

              .nav-container {
                  max-width: 1400px;
                  margin: 0 auto;
                  padding: 0 2rem;
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  height: 80px;
              }

              .nav-brand {
                  font-size: 1.5rem;
                  font-weight: 700;
                  color: #2d3748;
                  text-decoration: none;
                  display: flex;
                  align-items: center;
                  gap: 0.5rem;
              }

              .nav-brand::before {
                  content: '🚦';
                  font-size: 1.5rem;
              }

              .nav-links {
                  display: flex;
                  gap: 1rem;
              }

              .nav-btn {
                  padding: 0.75rem 1.5rem;
                  border-radius: 0.75rem;
                  text-decoration: none;
                  font-weight: 500;
                  font-size: 0.875rem;
                  transition: all 0.3s ease;
                  border: 1px solid transparent;
              }

              .nav-btn-primary {
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
              }

              .nav-btn-primary:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
              }

              .main-content {
                  flex: 1;
                  padding: 2rem;
                  max-width: 1400px;
                  margin: 0 auto;
                  width: 100%;
              }

              .dashboard-card {
                  background: rgba(255, 255, 255, 0.95);
                  backdrop-filter: blur(20px);
                  border-radius: 1.5rem;
                  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1);
                  overflow: hidden;
                  border: 1px solid rgba(255, 255, 255, 0.2);
              }

              .card-header {
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                  padding: 2rem;
                  text-align: center;
              }

              .card-title {
                  font-size: 2rem;
                  font-weight: 600;
                  margin: 0;
                  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }

              .card-subtitle {
                  font-size: 1rem;
                  opacity: 0.9;
                  margin: 0.5rem 0 0 0;
                  font-weight: 400;
              }

              .card-content {
                  padding: 2rem;
              }

              .stats-grid {
                  display: grid;
                  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                  gap: 1.5rem;
                  margin-bottom: 2rem;
              }

              .stat-card {
                  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                  border-radius: 1rem;
                  padding: 1.5rem;
                  border: 1px solid rgba(255, 255, 255, 0.5);
                  transition: all 0.3s ease;
              }

              .stat-card:hover {
                  transform: translateY(-4px);
                  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.1);
              }

              .stat-title {
                  font-size: 0.875rem;
                  font-weight: 500;
                  color: #718096;
                  text-transform: uppercase;
                  letter-spacing: 0.05em;
                  margin-bottom: 0.5rem;
              }

              .stat-value {
                  font-size: 2rem;
                  font-weight: 700;
                  color: #2d3748;
                  margin-bottom: 0.25rem;
              }

              .stat-description {
                  font-size: 0.875rem;
                  color: #718096;
              }

              .table-container {
                  background: white;
                  border-radius: 1rem;
                  overflow: hidden;
                  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
                  border: 1px solid #e2e8f0;
              }

              .table {
                  width: 100%;
                  border-collapse: collapse;
              }

              .table th {
                  background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
                  color: white;
                  padding: 1.25rem 1.5rem;
                  text-align: left;
                  font-weight: 600;
                  font-size: 0.875rem;
                  text-transform: uppercase;
                  letter-spacing: 0.05em;
                  border-bottom: 1px solid #2d3748;
              }

              .table td {
                  padding: 1.25rem 1.5rem;
                  border-bottom: 1px solid #e2e8f0;
                  transition: all 0.2s ease;
              }

              .table tr:hover td {
                  background: #f8fafc;
              }

              .status-indicator {
                  display: inline-flex;
                  align-items: center;
                  gap: 0.75rem;
              }

              .status-light {
                  width: 1rem;
                  height: 1rem;
                  border-radius: 50%;
                  border: 2px solid #e2e8f0;
                  position: relative;
                  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);
              }

              .status-green {
                  background: radial-gradient(circle at 30% 30%, #48bb78, #38a169);
                  box-shadow: 0 0 15px rgba(72, 187, 120, 0.4);
              }

              .status-red {
                  background: radial-gradient(circle at 30% 30%, #f56565, #e53e3e);
                  box-shadow: 0 0 15px rgba(245, 101, 101, 0.4);
              }

              .status-yellow {
                  background: radial-gradient(circle at 30% 30%, #ed8936, #dd6b20);
                  box-shadow: 0 0 15px rgba(237, 137, 54, 0.4);
              }

              .status-text {
                  font-weight: 600;
                  font-size: 0.875rem;
                  text-transform: capitalize;
                  color: #2d3748;
              }

              .host-name {
                  font-weight: 500;
                  color: #2d3748;
                  font-size: 0.875rem;
              }

              .id-number {
                  font-weight: 700;
                  color: #718096;
                  font-size: 1rem;
              }

              .error-message {
                  background: linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%);
                  color: #c53030;
                  padding: 1.5rem;
                  border-radius: 1rem;
                  border: 1px solid #fbb6ce;
                  text-align: center;
                  font-weight: 500;
              }

              .footer {
                  text-align: center;
                  padding: 2rem;
                  background: rgba(255, 255, 255, 0.8);
                  backdrop-filter: blur(10px);
                  border-top: 1px solid rgba(255, 255, 255, 0.2);
                  margin-top: 2rem;
              }

              .footer-text {
                  color: #718096;
                  font-size: 0.875rem;
                  margin: 0;
              }

              @media (max-width: 768px) {
                  .nav-container {
                      padding: 0 1rem;
                  }

                  .nav-brand {
                      font-size: 1.25rem;
                  }

                  .main-content {
                      padding: 1rem;
                  }

                  .card-header {
                      padding: 1.5rem;
                  }

                  .card-title {
                      font-size: 1.5rem;
                  }

                  .stats-grid {
                      grid-template-columns: 1fr;
                      gap: 1rem;
                  }

                  .table-container {
                      overflow-x: auto;
                  }

                  .table th,
                  .table td {
                      padding: 0.75rem;
                      white-space: nowrap;
                  }
              }
          </style>
          </style>
      </head>
      <body>
          <div class="app">
              <nav class="navbar">
                  <div class="nav-container">
                      <a href="/" class="nav-brand">${config.appName}</a>
                      <div class="nav-links">
                          <a href="/" class="nav-btn nav-btn-primary">Dashboard</a>
                          <a href="/api-test" class="nav-btn nav-btn-primary">API Test</a>
                      </div>
                  </div>
              </nav>

              <main class="main-content">
                  <div class="dashboard-card">
                      <div class="card-header">
                          <h1 class="card-title">Connection Status Dashboard</h1>
                          <p class="card-subtitle">Real-time monitoring of connection health</p>
                      </div>

                      <div class="card-content">
                          <div class="stats-grid">
                              <div class="stat-card">
                                  <div class="stat-title">Total Connections</div>
                                  <div class="stat-value">${data.length}</div>
                                  <div class="stat-description">Active monitored endpoints</div>
                              </div>
                              <div class="stat-card">
                                  <div class="stat-title">Healthy Connections</div>
                                  <div class="stat-value">${data.filter(c => c.Result.toLowerCase() === 'green').length}</div>
                                  <div class="stat-description">Currently operational</div>
                              </div>
                              <div class="stat-card">
                                  <div class="stat-title">Issues Detected</div>
                                  <div class="stat-value">${data.filter(c => c.Result.toLowerCase() !== 'green').length}</div>
                                  <div class="stat-description">Require attention</div>
                              </div>
                          </div>

                          <div class="table-container">
                              <table class="table">
                                  <thead>
                                      <tr>
                                          <th>ID</th>
                                          <th>Host</th>
                                          <th>Status</th>
                                      </tr>
                                  </thead>
                                  <tbody>
                                      ${data.map(connection => {
                                          const statusClass = connection.Result.toLowerCase() === 'green' ? 'status-green' :
                                                            connection.Result.toLowerCase() === 'red' ? 'status-red' : 'status-yellow';
                                          return `
                                          <tr>
                                              <td><span class="id-number">${connection.ID}</span></td>
                                              <td><span class="host-name">${connection.Host}</span></td>
                                              <td>
                                                  <div class="status-indicator">
                                                      <div class="status-light ${statusClass}"></div>
                                                      <span class="status-text">${connection.Result}</span>
                                                  </div>
                                              </td>
                                          </tr>
                                      `;}).join('')}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  </div>
              </main>

              <footer class="footer">
                  <p class="footer-text">Created and maintained by SAP Integration Team</p>
              </footer>
          </div>
      </body>
      </html>
    `;
    res.send(html);
  } catch (error) {
    console.error('Error fetching data:', error.message);
    const errorHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${config.appName}</title>
          <style>
              body {
                  font-family: Arial, sans-serif;
                  margin: 20px;
                  background-color: #f5f5f5;
              }
              .container {
                  max-width: 800px;
                  margin: 0 auto;
              }
              .error {
                  color: #d32f2f;
                  text-align: center;
                  margin: 20px 0;
                  padding: 20px;
                  background-color: #ffebee;
                  border-radius: 4px;
                  border: 1px solid #ffcdd2;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h1>${config.appName}</h1>
              <div class="error">
                  <strong>Error loading connection data:</strong><br>
                  ${error.message}
              </div>
          </div>
      </body>
      </html>
    `;
    res.status(500).send(errorHtml);
  }
});

// Legacy dashboard route - kept for backward compatibility
app.get('/legacy', async (req, res) => {
  try {
    const response = await axios.get(config.connectionTableUrl);
    const data = response.data.value || [];

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Demo App - Connection Table</title>
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  margin: 0;
                  padding: 20px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  min-height: 100vh;
                  color: #333;
              }
              .container {
                  max-width: 1200px;
                  margin: 20px auto;
                  background: white;
                  border-radius: 15px;
                  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                  overflow: hidden;
              }
              .header {
                  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
                  color: white;
                  padding: 30px;
                  text-align: center;
                  position: relative;
              }
              .header::before {
                  content: '🚦';
                  font-size: 2em;
                  position: absolute;
                  left: 30px;
                  top: 50%;
                  transform: translateY(-50%);
              }
              .user-info {
                  position: absolute;
                  right: 30px;
                  top: 50%;
                  transform: translateY(-50%);
                  display: flex;
                  align-items: center;
                  gap: 10px;
              }
              .user-info span {
                  color: white;
                  font-weight: 500;
              }
              .logout-btn, .user-mgmt-btn {
                  background: rgba(255, 255, 255, 0.2);
                  color: white;
                  border: 1px solid rgba(255, 255, 255, 0.3);
                  padding: 8px 16px;
                  border-radius: 6px;
                  text-decoration: none;
                  font-weight: 500;
                  transition: all 0.3s ease;
                  font-size: 14px;
              }
              .logout-btn:hover, .user-mgmt-btn:hover {
                  background: rgba(255, 255, 255, 0.3);
                  transform: translateY(-1px);
              }
              .user-mgmt-btn {
                  background: rgba(52, 152, 219, 0.8);
                  border: 1px solid rgba(52, 152, 219, 1);
              }
              .user-mgmt-btn:hover {
                  background: rgba(52, 152, 219, 1);
              }
              h1 {
                  margin: 0;
                  font-size: 2.5em;
                  font-weight: 300;
                  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
              }
              .subtitle {
                  margin: 10px 0 0 0;
                  font-size: 1.1em;
                  opacity: 0.9;
                  font-weight: 300;
              }
              table {
                  width: 100%;
                  border-collapse: collapse;
                  background-color: white;
              }
              th {
                  background: linear-gradient(135deg, ${config.theme.secondaryColor} 0%, #2980b9 100%);
                  color: white;
                  padding: 20px;
                  text-align: left;
                  font-weight: 600;
                  font-size: 1.1em;
                  text-transform: uppercase;
                  letter-spacing: 1px;
              }
              td {
                  padding: 18px 20px;
                  border-bottom: 1px solid #ecf0f1;
                  transition: all 0.3s ease;
              }
              tr {
                  transition: all 0.3s ease;
              }
              tr:hover {
                  background-color: #f8f9fa;
                  transform: scale(1.01);
                  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
              }
              .traffic-light {
                  display: flex;
                  align-items: center;
                  gap: 15px;
              }
              .light {
                  width: 30px;
                  height: 30px;
                  border-radius: 50%;
                  border: 3px solid #ddd;
                  position: relative;
                  box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
                  transition: all 0.3s ease;
              }
              .status-green {
                  background: radial-gradient(circle at 30% 30%, #4CAF50, #2E7D32);
                  box-shadow: 0 0 20px rgba(76, 175, 80, 0.6);
              }
              .status-red {
                  background: radial-gradient(circle at 30% 30%, #f44336, #c62828);
                  box-shadow: 0 0 20px rgba(244, 67, 54, 0.6);
              }
              .status-yellow {
                  background: radial-gradient(circle at 30% 30%, #ffeb3b, #f9a825);
                  box-shadow: 0 0 20px rgba(255, 235, 59, 0.6);
              }
              .status-text {
                  font-weight: 600;
                  font-size: 1.1em;
                  text-transform: capitalize;
              }
              .host-name {
                  font-weight: 500;
                  color: #2c3e50;
              }
              .id-number {
                  font-weight: bold;
                  color: #7f8c8d;
                  font-size: 1.2em;
              }
              .error {
                  color: #d32f2f;
                  text-align: center;
                  margin: 20px 0;
                  padding: 20px;
                  background-color: #ffebee;
                  border-radius: 8px;
                  border: 1px solid #ffcdd2;
                  font-weight: 500;
              }
              .content {
                  padding: 30px;
                  overflow-x: auto;
              }
              table {
                  min-width: 100%;
              }
              @media (max-width: 768px) {
                  body {
                      padding: 10px;
                  }
                  .container {
                      margin: 0;
                      border-radius: 10px;
                  }
                  .header {
                      padding: 20px 15px;
                      text-align: center;
                      position: relative;
                  }
                  .header::before {
                      display: block;
                      position: static;
                      margin-bottom: 10px;
                      font-size: 2em;
                  }
                  .user-info {
                      display: none; /* Hide user info on mobile for simplicity */
                  }
                  h1 {
                      font-size: 1.8em;
                      line-height: 1.2;
                  }
                  .subtitle {
                      font-size: 0.9em;
                  }
                  .content {
                      padding: 15px;
                      overflow-x: auto;
                  }
                  table {
                      min-width: 100%;
                      font-size: 14px;
                  }
                  th, td {
                      padding: 12px 8px;
                      white-space: nowrap;
                  }
                  th {
                      font-size: 12px;
                      padding: 15px 8px;
                  }
                  .traffic-light {
                      flex-direction: column;
                      gap: 6px;
                      align-items: center;
                      min-width: 60px;
                  }
                  .light {
                      width: 25px;
                      height: 25px;
                  }
                  .status-text {
                      font-size: 12px;
                      font-weight: 500;
                  }
                  .host-name {
                      font-size: 14px;
                      word-break: break-all;
                  }
                  .id-number {
                      font-size: 16px;
                  }
              }

              @media (max-width: 480px) {
                  .header {
                      padding: 15px 10px;
                  }
                  h1 {
                      font-size: 1.5em;
                  }
                  .content {
                      padding: 10px;
                  }
                  table {
                      font-size: 12px;
                  }
                  th, td {
                      padding: 8px 4px;
                  }
                  .traffic-light {
                      min-width: 50px;
                  }
                  .light {
                      width: 20px;
                      height: 20px;
                  }
                  .status-text {
                      font-size: 11px;
                  }
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>Connection Status Dashboard</h1>
                  <div class="subtitle">Real-time monitoring of connection health</div>
                  <div style="margin-top: 20px;">
                      <a href="/api-test" style="background: rgba(255, 255, 255, 0.2); color: white; border: 1px solid rgba(255, 255, 255, 0.3); padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 500; transition: all 0.3s ease; display: inline-block;">🔗 API Test Tool</a>
                  </div>
              </div>
              <div class="content">
                  <table>
                      <thead>
                          <tr>
                              <th>ID</th>
                              <th>Host</th>
                              <th>Status</th>
                          </tr>
                      </thead>
                  <tbody>
                      ${data.map(connection => {
                          const statusClass = connection.Result.toLowerCase() === 'green' ? 'status-green' :
                                            connection.Result.toLowerCase() === 'red' ? 'status-red' : 'status-yellow';
                          return `
                          <tr>
                              <td><span class="id-number">${connection.ID}</span></td>
                              <td><span class="host-name">${connection.Host}</span></td>
                              <td>
                                  <div class="traffic-light">
                                      <div class="light ${statusClass}"></div>
                                      <span class="status-text">${connection.Result}</span>
                                  </div>
                              </td>
                          </tr>
                      `;}).join('')}
                  </tbody>
              </table>
              </table>
          </div>
      </body>
      </html>
    `;
    res.send(html);
  } catch (error) {
    console.error('Error fetching data:', error.message);
    const errorHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${config.appName}</title>
          <style>
              body {
                  font-family: Arial, sans-serif;
                  margin: 20px;
                  background-color: #f5f5f5;
              }
              .container {
                  max-width: 800px;
                  margin: 0 auto;
              }
              .error {
                  color: #d32f2f;
                  text-align: center;
                  margin: 20px 0;
                  padding: 20px;
                  background-color: #ffebee;
                  border-radius: 4px;
                  border: 1px solid #ffcdd2;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h1>${config.appName}</h1>
              <div class="error">
                  <strong>Error loading connection data:</strong><br>
                  ${error.message}
              </div>
          </div>
      </body>
      </html>
    `;
    res.status(500).send(errorHtml);
  }
// New route for host/port input form
app.get('/api-test', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>API Test Tool</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                margin: 0;
                padding: 20px;
                background: ${config.theme.backgroundGradient};
                min-height: 100vh;
                color: #333;
            }
            .container {
                max-width: 800px;
                margin: 20px auto;
                background: white;
                border-radius: 15px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                overflow: hidden;
            }
            .header {
                background: linear-gradient(135deg, ${config.theme.primaryColor} 0%, ${config.theme.secondaryColor} 100%);
                color: white;
                padding: 30px;
                text-align: center;
            }
            .back-btn {
                position: absolute;
                left: 30px;
                top: 50%;
                transform: translateY(-50%);
                background: rgba(255, 255, 255, 0.2);
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.3);
                padding: 8px 16px;
                border-radius: 6px;
                text-decoration: none;
                font-weight: 500;
                transition: all 0.3s ease;
            }
            .back-btn:hover {
                background: rgba(255, 255, 255, 0.3);
                transform: translate(-1px, -50%);
            }
            h1 {
                margin: 0;
                font-size: 2.5em;
                font-weight: 300;
                text-shadow: 0 2px 4px rgba(0,0,0,0.3);
            }
            .form-container {
                padding: 30px;
            }
            .form-group {
                margin-bottom: 20px;
            }
            label {
                display: block;
                margin-bottom: 8px;
                font-weight: 600;
                color: #2c3e50;
            }
            input[type="text"], input[type="password"] {
                width: 100%;
                padding: 12px;
                border: 2px solid #ecf0f1;
                border-radius: 8px;
                font-size: 16px;
                transition: border-color 0.3s ease;
                box-sizing: border-box;
            }
            input[type="text"]:focus, input[type="password"]:focus {
                outline: none;
                border-color: #3498db;
            }
            button {
                background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
                color: white;
                padding: 14px 30px;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                width: 100%;
            }
            button:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 20px rgba(0,0,0,0.2);
            }
            .response {
                margin-top: 30px;
                padding: 20px;
                background-color: #f8f9fa;
                border-radius: 8px;
                border-left: 4px solid #3498db;
            }
            .response h3 {
                margin-top: 0;
                color: #2c3e50;
            }
            .response pre {
                background-color: #ecf0f1;
                padding: 15px;
                border-radius: 4px;
                overflow-x: auto;
                font-size: 14px;
                color: #34495e;
            }
            .error {
                color: #d32f2f;
                background-color: #ffebee;
                padding: 10px;
                border-radius: 4px;
                border: 1px solid #ffcdd2;
                margin-top: 20px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <a href="/" class="back-btn">← Back to Dashboard</a>
                <h1>API Test Tool</h1>
            </div>
            <div class="form-container">
                <form action="/api-test" method="POST">
                    <div class="form-group">
                        <label for="host">Host:</label>
                        <input type="text" id="host" name="host" required placeholder="e.g., api.example.com">
                    </div>
                    <div class="form-group">
                        <label for="port">Port:</label>
                        <input type="text" id="port" name="port" required placeholder="e.g., 443">
                    </div>
                    <div class="form-group">
                        <label for="username">Username:</label>
                        <input type="text" id="username" name="username" required placeholder="API username">
                    </div>
                    <div class="form-group">
                        <label for="password">Password:</label>
                        <input type="password" id="password" name="password" required placeholder="API password">
                    </div>
                    <button type="submit">Test API</button>
                </form>
            </div>
            <footer style="text-align: center; padding: 20px; background-color: #f8f9fa; border-top: 1px solid #e9ecef; margin-top: 20px;">
                <p style="margin: 0; color: #6c757d; font-size: 14px;">Created and maintained by SAP Integration Team</p>
            </footer>
        </div>
    </body>
    </html>
  `;
  res.send(html);
});

// GET route for API test form
app.get('/api-test', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${config.appName} - API Test Tool</title>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

            * {
                box-sizing: border-box;
            }

            body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                margin: 0;
                padding: 0;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                color: #1a202c;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }

            .app {
                min-height: 100vh;
                display: flex;
                flex-direction: column;
            }

            .navbar {
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(20px);
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
                position: sticky;
                top: 0;
                z-index: 50;
            }

            .nav-container {
                max-width: 1400px;
                margin: 0 auto;
                padding: 0 2rem;
                display: flex;
                align-items: center;
                justify-content: space-between;
                height: 80px;
            }

            .nav-brand {
                font-size: 1.5rem;
                font-weight: 700;
                color: #2d3748;
                text-decoration: none;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }

            .nav-brand::before {
                content: '🔗';
                font-size: 1.5rem;
            }

            .nav-links {
                display: flex;
                gap: 1rem;
            }

            .nav-btn {
                padding: 0.75rem 1.5rem;
                border-radius: 0.75rem;
                text-decoration: none;
                font-weight: 500;
                font-size: 0.875rem;
                transition: all 0.3s ease;
                border: 1px solid transparent;
            }

            .nav-btn-secondary {
                background: rgba(255, 255, 255, 0.9);
                color: #4a5568;
                border: 1px solid #e2e8f0;
            }

            .nav-btn-secondary:hover {
                background: white;
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
            }

            .nav-btn-primary {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
            }

            .nav-btn-primary:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
            }

            .main-content {
                flex: 1;
                padding: 2rem;
                max-width: 1400px;
                margin: 0 auto;
                width: 100%;
            }

            .test-card {
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(20px);
                border-radius: 1.5rem;
                box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1);
                overflow: hidden;
                border: 1px solid rgba(255, 255, 255, 0.2);
            }

            .card-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 2rem;
                text-align: center;
            }

            .card-title {
                font-size: 2rem;
                font-weight: 600;
                margin: 0;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            }

            .card-subtitle {
                font-size: 1rem;
                opacity: 0.9;
                margin: 0.5rem 0 0 0;
                font-weight: 400;
            }

            .card-content {
                padding: 2rem;
            }

            .form-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
                margin-bottom: 2rem;
            }

            .form-group {
                display: flex;
                flex-direction: column;
            }

            .form-label {
                font-size: 0.875rem;
                font-weight: 600;
                color: #4a5568;
                margin-bottom: 0.5rem;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }

            .form-input {
                padding: 1rem;
                border: 2px solid #e2e8f0;
                border-radius: 0.75rem;
                font-size: 1rem;
                transition: all 0.3s ease;
                background: white;
                color: #2d3748;
            }

            .form-input:focus {
                outline: none;
                border-color: #667eea;
                box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
            }

            .test-btn {
                width: 100%;
                padding: 1rem 2rem;
                background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
                color: white;
                border: none;
                border-radius: 0.75rem;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(72, 187, 120, 0.3);
            }

            .test-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(72, 187, 120, 0.4);
            }

            .test-btn:disabled {
                opacity: 0.6;
                cursor: not-allowed;
                transform: none;
            }

            .result-card {
                margin-top: 2rem;
                padding: 2rem;
                border-radius: 1rem;
                text-align: center;
                font-size: 1.25rem;
                font-weight: 600;
                border: 2px solid;
            }

            .result-success {
                background: linear-gradient(135deg, #f0fff4 0%, #c6f6d5 100%);
                color: #22543d;
                border-color: #9ae6b4;
            }

            .result-error {
                background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
                color: #742a2a;
                border-color: #feb2b2;
            }

            .footer {
                text-align: center;
                padding: 2rem;
                background: rgba(255, 255, 255, 0.8);
                backdrop-filter: blur(10px);
                border-top: 1px solid rgba(255, 255, 255, 0.2);
                margin-top: 2rem;
            }

            .footer-text {
                color: #718096;
                font-size: 0.875rem;
                margin: 0;
            }

            @media (max-width: 768px) {
                .nav-container {
                    padding: 0 1rem;
                }

                .nav-brand {
                    font-size: 1.25rem;
                }

                .main-content {
                    padding: 1rem;
                }

                .card-header {
                    padding: 1.5rem;
                }

                .card-title {
                    font-size: 1.5rem;
                }

                .form-grid {
                    grid-template-columns: 1fr;
                    gap: 1.5rem;
                }
            }
        </style>
    </head>
    <body>
        <div class="app">
            <nav class="navbar">
                <div class="nav-container">
                    <a href="/" class="nav-brand">API Test Tool</a>
                    <div class="nav-links">
                        <a href="/" class="nav-btn nav-btn-secondary">← Dashboard</a>
                        <a href="/api-test" class="nav-btn nav-btn-primary">API Test</a>
                    </div>
                </div>
            </nav>

            <main class="main-content">
                <div class="test-card">
                    <div class="card-header">
                        <h1 class="card-title">API Connectivity Test</h1>
                        <p class="card-subtitle">Test API endpoints with basic authentication</p>
                    </div>

                    <div class="card-content">
                        <form action="/api-test" method="POST">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="host" class="form-label">Host</label>
                                    <input type="text" id="host" name="host" required placeholder="api.example.com" class="form-input">
                                </div>

                                <div class="form-group">
                                    <label for="port" class="form-label">Port</label>
                                    <input type="text" id="port" name="port" required placeholder="443" class="form-input">
                                </div>

                                <div class="form-group">
                                    <label for="username" class="form-label">Username</label>
                                    <input type="text" id="username" name="username" required placeholder="API username" class="form-input">
                                </div>

                                <div class="form-group">
                                    <label for="password" class="form-label">Password</label>
                                    <input type="password" id="password" name="password" required placeholder="API password" class="form-input">
                                </div>
                            </div>

                            <button type="submit" class="test-btn">Test API Connection</button>
                        </form>
                    </div>
                </div>
            </main>

            <footer class="footer">
                <p class="footer-text">Created and maintained by SAP Integration Team</p>
            </footer>
        </div>
    </body>
    </html>
  `;
  res.send(html);
});

// POST route to handle API call with basic auth
app.post('/api-test', async (req, res) => {
  const { host, port, username, password } = req.body;

  try {
    const url = `https://${host}:${port}`;
    const auth = Buffer.from(`${username}:${password}`).toString('base64');

    const response = await axios.get(url, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: config.apiTest.timeout
    });

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>API Test Tool</title>
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  margin: 0;
                  padding: 20px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  min-height: 100vh;
                  color: #333;
              }
              .container {
                  max-width: 800px;
                  margin: 20px auto;
                  background: white;
                  border-radius: 15px;
                  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                  overflow: hidden;
              }
              .header {
                  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
                  color: white;
                  padding: 30px;
                  text-align: center;
              }
              .back-btn {
                  position: absolute;
                  left: 30px;
                  top: 50%;
                  transform: translateY(-50%);
                  background: rgba(255, 255, 255, 0.2);
                  color: white;
                  border: 1px solid rgba(255, 255, 255, 0.3);
                  padding: 8px 16px;
                  border-radius: 6px;
                  text-decoration: none;
                  font-weight: 500;
                  transition: all 0.3s ease;
              }
              .back-btn:hover {
                  background: rgba(255, 255, 255, 0.3);
                  transform: translate(-1px, -50%);
              }
              h1 {
                  margin: 0;
                  font-size: 2.5em;
                  font-weight: 300;
                  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
              }
              .form-container {
                  padding: 30px;
              }
              .form-group {
                  margin-bottom: 20px;
              }
              label {
                  display: block;
                  margin-bottom: 8px;
                  font-weight: 600;
                  color: #2c3e50;
              }
              input[type="text"], input[type="password"] {
                  width: 100%;
                  padding: 12px;
                  border: 2px solid #ecf0f1;
                  border-radius: 8px;
                  font-size: 16px;
                  transition: border-color 0.3s ease;
                  box-sizing: border-box;
              }
              input[type="text"]:focus, input[type="password"]:focus {
                  outline: none;
                  border-color: #3498db;
              }
              button {
                  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
                  color: white;
                  padding: 14px 30px;
                  border: none;
                  border-radius: 8px;
                  font-size: 16px;
                  font-weight: 600;
                  cursor: pointer;
                  transition: all 0.3s ease;
                  width: 100%;
              }
              button:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 10px 20px rgba(0,0,0,0.2);
              }
              .result {
                  margin-top: 30px;
                  padding: 20px;
                  border-radius: 8px;
                  text-align: center;
                  font-size: 18px;
                  font-weight: 600;
              }
              .success {
                  background-color: #e8f5e8;
                  color: #388e3c;
                  border: 1px solid #c8e6c9;
              }
              .error {
                  background-color: #ffebee;
                  color: #d32f2f;
                  border: 1px solid #ffcdd2;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <a href="/" class="back-btn">← Back to Dashboard</a>
                  <h1>API Test Tool</h1>
              </div>
              <div class="form-container">
                  <form action="/api-test" method="POST">
                      <div class="form-group">
                          <label for="host">Host:</label>
                          <input type="text" id="host" name="host" value="${host}" required placeholder="e.g., api.example.com">
                      </div>
                      <div class="form-group">
                          <label for="port">Port:</label>
                          <input type="text" id="port" name="port" value="${port}" required placeholder="e.g., 443">
                      </div>
                      <div class="form-group">
                          <label for="username">Username:</label>
                          <input type="text" id="username" name="username" value="${username}" required placeholder="API username">
                      </div>
                      <div class="form-group">
                          <label for="password">Password:</label>
                          <input type="password" id="password" name="password" value="${password}" required placeholder="API password">
                      </div>
                      <button type="submit">Test API</button>
                  </form>
                  <div class="result success">
                      ✓ Host is reachable
                  </div>
              </div>
              <footer style="text-align: center; padding: 20px; background-color: #f8f9fa; border-top: 1px solid #e9ecef; margin-top: 20px;">
                  <p style="margin: 0; color: #6c757d; font-size: 14px;">Created and maintained by SAP Integration Team</p>
              </footer>
          </div>
      </body>
      </html>
    `;
    res.send(html);
  } catch (error) {
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>API Test Tool</title>
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  margin: 0;
                  padding: 20px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  min-height: 100vh;
                  color: #333;
              }
              .container {
                  max-width: 800px;
                  margin: 20px auto;
                  background: white;
                  border-radius: 15px;
                  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                  overflow: hidden;
              }
              .header {
                  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
                  color: white;
                  padding: 30px;
                  text-align: center;
              }
              .back-btn {
                  position: absolute;
                  left: 30px;
                  top: 50%;
                  transform: translateY(-50%);
                  background: rgba(255, 255, 255, 0.2);
                  color: white;
                  border: 1px solid rgba(255, 255, 255, 0.3);
                  padding: 8px 16px;
                  border-radius: 6px;
                  text-decoration: none;
                  font-weight: 500;
                  transition: all 0.3s ease;
              }
              .back-btn:hover {
                  background: rgba(255, 255, 255, 0.3);
                  transform: translate(-1px, -50%);
              }
              h1 {
                  margin: 0;
                  font-size: 2.5em;
                  font-weight: 300;
                  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
              }
              .form-container {
                  padding: 30px;
              }
              .form-group {
                  margin-bottom: 20px;
              }
              label {
                  display: block;
                  margin-bottom: 8px;
                  font-weight: 600;
                  color: #2c3e50;
              }
              input[type="text"], input[type="password"] {
                  width: 100%;
                  padding: 12px;
                  border: 2px solid #ecf0f1;
                  border-radius: 8px;
                  font-size: 16px;
                  transition: border-color 0.3s ease;
                  box-sizing: border-box;
              }
              input[type="text"]:focus, input[type="password"]:focus {
                  outline: none;
                  border-color: #3498db;
              }
              button {
                  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
                  color: white;
                  padding: 14px 30px;
                  border: none;
                  border-radius: 8px;
                  font-size: 16px;
                  font-weight: 600;
                  cursor: pointer;
                  transition: all 0.3s ease;
                  width: 100%;
              }
              button:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 10px 20px rgba(0,0,0,0.2);
              }
              .result {
                  margin-top: 30px;
                  padding: 20px;
                  border-radius: 8px;
                  text-align: center;
                  font-size: 18px;
                  font-weight: 600;
              }
              .success {
                  background-color: #e8f5e8;
                  color: #388e3c;
                  border: 1px solid #c8e6c9;
              }
              .error {
                  background-color: #ffebee;
                  color: #d32f2f;
                  border: 1px solid #ffcdd2;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <a href="/" class="back-btn">← Back to Dashboard</a>
                  <h1>API Test Tool</h1>
              </div>
              <div class="form-container">
                  <form action="/api-test" method="POST">
                      <div class="form-group">
                          <label for="host">Host:</label>
                          <input type="text" id="host" name="host" value="${host}" required placeholder="e.g., api.example.com">
                      </div>
                      <div class="form-group">
                          <label for="port">Port:</label>
                          <input type="text" id="port" name="port" value="${port}" required placeholder="e.g., 443">
                      </div>
                      <div class="form-group">
                          <label for="username">Username:</label>
                          <input type="text" id="username" name="username" value="${username}" required placeholder="API username">
                      </div>
                      <div class="form-group">
                          <label for="password">Password:</label>
                          <input type="password" id="password" name="password" value="${password}" required placeholder="API password">
                      </div>
                      <button type="submit">Test API</button>
                  </form>
                  <div class="result error">
                      ✗ Host is not reachable
                  </div>
              </div>
              <footer style="text-align: center; padding: 20px; background-color: #f8f9fa; border-top: 1px solid #e9ecef; margin-top: 20px;">
                  <p style="margin: 0; color: #6c757d; font-size: 14px;">Created and maintained by SAP Integration Team</p>
              </footer>
          </div>
      </body>
      </html>
    `;
    res.send(html);
  }
});
});

app.listen(config.port, () => {
  console.log(`${config.appName} v${config.appVersion} listening on port ${config.port}`);
});