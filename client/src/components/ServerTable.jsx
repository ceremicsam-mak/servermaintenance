import React, { useState } from 'react';

const DiskBar = ({ diskUsage }) => {
    // diskUsage prop here is actually a single disk object based on the map in ServerRow
    const disk = diskUsage[0];
    if (!disk) return <span>N/A</span>;

    const usedPercent = disk.use || 0;
    let colorClass = 'success';
    if (usedPercent > 70) colorClass = 'warning';
    if (usedPercent > 90) colorClass = 'danger';

    const totalGB = (disk.size / 1024 / 1024 / 1024);
    const usedGB = (disk.used / 1024 / 1024 / 1024);
    const freeGB = totalGB - usedGB;

    return (
        <div className="disk-usage" style={{ marginBottom: '0.5rem' }}>
            <div className="detail-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Disk {disk.fs}</span>
                <span style={{ color: colorClass === 'danger' ? '#ef4444' : '#94a3b8' }}>
                    {freeGB.toFixed(1)} GB Free
                </span>
            </div>
            <div className="disk-bar">
                <div
                    className={`disk-fill ${colorClass}`}
                    style={{ width: `${usedPercent}%` }}
                ></div>
            </div>
            <div className="detail-label" style={{ textAlign: 'right', marginTop: '2px' }}>
                {usedGB.toFixed(1)}GB used of {totalGB.toFixed(1)}GB ({usedPercent.toFixed(1)}%)
            </div>
        </div>
    );
};

const Checklist = ({ serverId }) => {
    // Local state for checkboxes to demonstrate interactivity
    const [checkedItems, setCheckedItems] = useState({});

    const toggle = (id) => {
        setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const tasks = [
        { id: 1, label: 'Logs Checked' },
        { id: 2, label: 'Disk Cleanup' },
        { id: 3, label: 'Antivirus' },
        { id: 4, label: 'Defrag' },
        { id: 5, label: 'Updates' },
        { id: 6, label: 'Reboot' },
    ];

    return (
        <div className="checklist">
            <div className="checklist-title">Maintenance Checklist</div>
            <div className="checklist-items">
                {tasks.map(task => (
                    <div
                        key={task.id}
                        className={`check-item ${checkedItems[task.id] ? 'checked' : ''}`}
                        onClick={() => toggle(task.id)}
                    >
                        <div className="checkbox">
                            {checkedItems[task.id] && <span className="check-mark">✓</span>}
                        </div>
                        <span>{task.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ServerRow = ({ server }) => {
    return (
        <tr className="server-row">
            <td colSpan="6">
                <div className="server-container">
                    {/* Header Row similar to sheet */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <div>
                            <div className="server-name">{server.name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{server.ip}</div>
                        </div>
                        <div>
                            {server.status === 'Online' ?
                                <span className="status-badge">Online</span> :
                                <span className="status-badge offline">Offline</span>
                            }
                        </div>
                    </div>

                    <table style={{ width: '100%', fontSize: '0.9rem', marginBottom: '1rem' }}>
                        <tbody>
                            <tr>
                                <td style={{ width: '15%', color: '#94a3b8' }}>Model</td>
                                <td style={{ width: '35%' }}>{server.model}</td>
                                <td style={{ width: '15%', color: '#94a3b8' }}>Memory</td>
                                <td style={{ width: '35%' }}>{server.memory}</td>
                            </tr>
                            <tr>
                                <td style={{ color: '#94a3b8' }}>OS</td>
                                <td>{server.os}</td>
                                <td style={{ color: '#94a3b8' }}>Last Restart/Uptime</td>
                                <td style={{ color: '#f59e0b', fontWeight: 'bold' }}>{server.lastRestart}</td>
                            </tr>
                            {server.lastWindowsUpdate && (
                                <tr>
                                    <td style={{ color: '#94a3b8' }}>Windows Update</td>
                                    <td colSpan="3">{server.lastWindowsUpdate}</td>
                                </tr>
                            )}
                            {server.symantec && (
                                <tr>
                                    <td style={{ color: '#94a3b8' }}>Symantec</td>
                                    <td colSpan="3">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ color: '#22c55e', fontWeight: 'bold' }}>✔ Protected</span>
                                            <span style={{ color: '#64748b' }}>|</span>
                                            <span>v{server.symantec.version}</span>
                                            <span style={{ color: '#64748b' }}>|</span>
                                            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Defs: {server.symantec.definitions}</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Hard Disk Section - Special Focus */}
                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                        <div style={{ color: '#94a3b8', marginBottom: '0.5rem', fontSize: '0.8rem', textTransform: 'uppercase' }}>Storage</div>
                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            {server.diskUsage && server.diskUsage.length > 0 ? (
                                server.diskUsage.map((d, i) => (
                                    <div key={i} style={{ flex: '1 1 300px' }}>
                                        {d.use !== undefined ? <DiskBar diskUsage={[d]} /> : <div>{d.fs}: {d.size}</div>}
                                    </div>
                                ))
                            ) : (
                                <div>{server.hardDisk}</div>
                            )}
                        </div>
                    </div>

                    <Checklist serverId={server.id} />
                </div>
            </td>
        </tr>
    );
};

const ServerTable = ({ servers }) => {
    return (
        <div className="table-container">
            <table className="server-table">
                <thead>
                    <tr>
                        <th>Server Details</th>
                    </tr>
                </thead>
                <tbody>
                    {servers.map(server => (
                        <ServerRow key={server.id} server={server} />
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ServerTable;
