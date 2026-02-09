import React, { useState, useEffect } from 'react';
import ServerTable from './components/ServerTable';
import ControlPanel from './components/ControlPanel';

function App() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(false); // Start false, wait for user action
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      // In dev, assuming proxy isn't set up yet, using absolute URL.
      // Ideally setup proxy in vite.config.js
      const response = await fetch('http://localhost:3002/api/servers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setServers(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Fetch error:", err);
      setError('Failed to fetch server data. Verify credentials and backend status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="header">
        <div className="title-group">
          <h1>Server Maintenance Dashboard</h1>
          <div className="subtitle">Real-time Monitoring & Checklist</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#64748b' }}>
          <div>Last Updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Never'}</div>
          <div>Total Servers: {servers.length}</div>
        </div>
      </header>

      <ControlPanel onFetch={fetchData} />

      {loading && <div style={{ textAlign: 'center', padding: '2rem' }}>Loading Server Data...</div>}

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--danger)',
          color: '#fca5a5',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {!loading && !error && <ServerTable servers={servers} />}
    </div>
  );
}

export default App;
