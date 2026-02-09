import React, { useState } from 'react';

const ControlPanel = ({ onFetch }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [selectedServers, setSelectedServers] = useState({
        'EAKHIARV-01': true,
        'EAKHISP01': false,
        'EAKHIHV01': false,
        'Custom': false
    });
    const [customServerName, setCustomServerName] = useState('');

    const [selectedFields, setSelectedFields] = useState({
        diskUsage: true,
        windowsUpdate: true,
        uptime: true,
        symantec: true,
        memory: true
    });

    const handleServerChange = (e) => {
        setSelectedServers({
            ...selectedServers,
            [e.target.name]: e.target.checked
        });
    };

    const handleCheckboxChange = (e) => {
        setSelectedFields({
            ...selectedFields,
            [e.target.name]: e.target.checked
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Filter enabled servers
        const serversToFetch = Object.keys(selectedServers).filter(k => selectedServers[k] && k !== 'Custom');
        if (selectedServers['Custom'] && customServerName) {
            serversToFetch.push(customServerName);
        }

        onFetch({ username, password, fields: selectedFields, servers: serversToFetch });
    };

    return (
        <div className="control-panel" style={{
            background: 'rgba(30, 41, 59, 0.7)',
            padding: '1.5rem',
            borderRadius: '12px',
            marginBottom: '2rem',
            border: '1px solid var(--border)'
        }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                {/* Credentials Section */}
                <div style={{ flex: '1 1 250px' }}>
                    <h3 style={{ marginTop: 0, fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase' }}>Remote Credentials</h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder="Username (e.g. domain\user)"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{
                                background: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--border)',
                                color: 'white',
                                padding: '0.5rem',
                                borderRadius: '6px',
                                width: '100%'
                            }}
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                background: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--border)',
                                color: 'white',
                                padding: '0.5rem',
                                borderRadius: '6px',
                                width: '100%'
                            }}
                        />
                    </div>
                </div>

                {/* Server Selection Section */}
                <div style={{ flex: '1 1 250px' }}>
                    <h3 style={{ marginTop: 0, fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase' }}>Select Servers</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label className="check-item">
                            <input type="checkbox" name="EAKHIARV-01" checked={selectedServers['EAKHIARV-01']} onChange={handleServerChange} style={{ marginRight: '8px' }} />
                            EAKHIARV-01
                        </label>
                        <label className="check-item">
                            <input type="checkbox" name="EAKHISP01" checked={selectedServers['EAKHISP01']} onChange={handleServerChange} style={{ marginRight: '8px' }} />
                            EAKHISP01
                        </label>
                        <label className="check-item">
                            <input type="checkbox" name="EAKHIHV01" checked={selectedServers['EAKHIHV01']} onChange={handleServerChange} style={{ marginRight: '8px' }} />
                            EAKHIHV01
                        </label>
                        <label className="check-item" style={{ display: 'flex', alignItems: 'center' }}>
                            <input type="checkbox" name="Custom" checked={selectedServers['Custom']} onChange={handleServerChange} style={{ marginRight: '8px' }} />
                            Custom:
                            <input
                                type="text"
                                value={customServerName}
                                onChange={(e) => setCustomServerName(e.target.value)}
                                disabled={!selectedServers['Custom']}
                                placeholder="ServerName"
                                style={{
                                    marginLeft: '5px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--border)',
                                    color: 'white',
                                    padding: '2px 5px',
                                    borderRadius: '4px',
                                    width: '120px'
                                }}
                            />
                        </label>
                    </div>
                </div>

                {/* Data Selection Section */}
                <div style={{ flex: '2 1 300px' }}>
                    <h3 style={{ marginTop: 0, fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase' }}>Data Selection</h3>
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        <label className="check-item">
                            <input type="checkbox" name="diskUsage" checked={selectedFields.diskUsage} onChange={handleCheckboxChange} style={{ marginRight: '8px' }} />
                            Disk Usage
                        </label>
                        <label className="check-item">
                            <input type="checkbox" name="uptime" checked={selectedFields.uptime} onChange={handleCheckboxChange} style={{ marginRight: '8px' }} />
                            Last Restart/Uptime
                        </label>
                        <label className="check-item">
                            <input type="checkbox" name="windowsUpdate" checked={selectedFields.windowsUpdate} onChange={handleCheckboxChange} style={{ marginRight: '8px' }} />
                            Last Windows Update
                        </label>
                        <label className="check-item">
                            <input type="checkbox" name="symantec" checked={selectedFields.symantec} onChange={handleCheckboxChange} style={{ marginRight: '8px' }} />
                            Symantec Info
                        </label>
                        <label className="check-item">
                            <input type="checkbox" name="memory" checked={selectedFields.memory} onChange={handleCheckboxChange} style={{ marginRight: '8px' }} />
                            Memory Info
                        </label>
                    </div>
                </div>

                {/* Action Button */}
                <div style={{ flex: '1 1 100%' }}>
                    <button
                        type="submit"
                        style={{
                            background: 'var(--primary)',
                            color: 'white',
                            border: 'none',
                            padding: '0.75rem 2rem',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'background 0.2s',
                            width: '100%'
                        }}
                        onMouseOver={(e) => e.target.style.background = 'var(--primary-dark)'}
                        onMouseOut={(e) => e.target.style.background = 'var(--primary)'}
                    >
                        Fetch Server Data
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ControlPanel;
