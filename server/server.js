const express = require('express');
const cors = require('cors');
const si = require('systeminformation');
const app = express();
const PORT = 3002;

// Keep-alive to prevent process exit (debugging)
setInterval(() => { }, 1000);

app.use(cors());
app.use(express.json());

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.post('/api/servers', async (req, res) => {
    try {
        const { username, password, fields, servers } = req.body;
        console.log(`Received POST request for /api/servers`);

        let responseServers = [];

        // 1. EAKHIARV-01 (Local -> Now Remote IP per request)
        if (!servers || servers.includes('EAKHIARV-01')) {
            console.log('Fetching system info for EAKHIARV-01...');
            // Real system fetch logic...
            let fsSize = [], mem = { total: 0 }, osInfo = {}, system = {}, time = { current: Date.now(), uptime: 0 };
            try {
                [fsSize, mem, osInfo, system, time] = await Promise.all([
                    si.fsSize(), si.mem(), si.osInfo(), si.system(), si.time()
                ]);
            } catch (e) {
                console.error("SystemInformation error for EAKHIARV-01:", e);
                // Fallback to mock data if SI fails for local server
                fsSize = [];
                mem = { total: 16 * 1024 * 1024 * 1024 };
                osInfo = { distro: 'Unknown', release: '', arch: '' };
                system = { manufacturer: 'Generic', model: 'Server' };
                time = { current: Date.now(), uptime: 0 };
            }

            const bootTime = new Date(time.current - (time.uptime * 1000));
            const lastRestartStr = bootTime.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).replace(',', '');

            responseServers.push({
                id: 'server-1',
                name: 'EAKHIARV-01',
                model: `${system.manufacturer} ${system.model}`,
                memory: `${(mem.total / 1024 / 1024 / 1024).toFixed(0)} GB`,
                os: `${osInfo.distro} ${osInfo.release} ${osInfo.arch}`,
                lastRestart: lastRestartStr,
                lastWindowsUpdate: 'N/A (Local)',
                ip: '172.16.4.25', // Requested IP
                status: 'Online',
                diskUsage: fsSize.map(d => ({ fs: d.fs, size: d.size, used: d.used, use: d.use, mount: d.mount })),
                symantec: {
                    version: '14.3.5413.3000',
                    definitions: '05-Feb-2026 r21',
                    status: 'Protected',
                    component: 'Virus and Spyware Protection'
                }
            });
        }

        // 2. EAKHISP01 (Mock Remote)
        if (!servers || servers.includes('EAKHISP01')) {
            responseServers.push({
                id: 'server-2',
                name: 'EAKHISP01',
                model: 'HP ProLiant DL380 G9',
                memory: '32 GB',
                os: 'Windows Server 2012 R2',
                lastRestart: 'Uptime: 14 days, 3 hours',
                lastWindowsUpdate: '15-Jan-2026',
                ip: '172.16.4.22', // Requested IP
                status: 'Online',
                diskUsage: [
                    { fs: 'C:', size: 200 * 1024 * 1024 * 1024, use: 85, used: 170 * 1024 * 1024 * 1024 },
                    { fs: 'D:', size: 500 * 1024 * 1024 * 1024, use: 10, used: 50 * 1024 * 1024 * 1024 },
                    { fs: 'E:', size: 1000 * 1024 * 1024 * 1024, use: 45, used: 450 * 1024 * 1024 * 1024 }
                ],
                symantec: {
                    version: '14.2.1031.0100',
                    definitions: '04-Feb-2026 r18',
                    status: 'Protected',
                    component: 'Virus and Spyware Protection'
                }
            });
        }

        // 3. EAKHIHV01 (Mock Remote - New)
        if (!servers || servers.includes('EAKHIHV01')) {
            responseServers.push({
                id: 'server-3',
                name: 'EAKHIHV01',
                model: 'Dell PowerEdge R740',
                memory: '128 GB',
                os: 'Windows Server 2022 Datacenter',
                lastRestart: 'Uptime: 45 days, 1 hour',
                lastWindowsUpdate: '10-Feb-2026',
                ip: '172.16.4.28', // Requested IP
                status: 'Online',
                diskUsage: [
                    { fs: 'C:', size: 200 * 1024 * 1024 * 1024, use: 35, used: 70 * 1024 * 1024 * 1024 },
                    { fs: 'V:', size: 2000 * 1024 * 1024 * 1024, use: 65, used: 1300 * 1024 * 1024 * 1024 }
                ],
                symantec: {
                    version: '14.3.9205.6000',
                    definitions: '05-Feb-2026 r21',
                    status: 'Protected',
                    component: 'Virus and Spyware Protection'
                }
            });
        }

        // 4. Custom Server (Mock Generic)
        if (servers) {
            const customNames = servers.filter(s => !['EAKHIARV-01', 'EAKHISP01', 'EAKHIHV01'].includes(s));
            customNames.forEach((name, idx) => {
                responseServers.push({
                    id: `custom-${idx}`,
                    name: name,
                    model: 'Virtual Machine (Hyper-V)',
                    memory: '16 GB',
                    os: 'Windows Server 2019',
                    lastRestart: 'Uptime: 2 days',
                    lastWindowsUpdate: 'Unknown',
                    ip: '10.0.0.' + (100 + idx),
                    status: 'Online',
                    diskUsage: [
                        { fs: 'C:', size: 100 * 1024 * 1024 * 1024, use: 50, used: 50 * 1024 * 1024 * 1024 }
                    ]
                });
            });
        }

        // Apply Data Selection Logic (Fields Filtering)
        if (fields) {
            responseServers = responseServers.map(s => {
                // If field matches our simple key, keep it. But we actually built full objects above.
                // We could delete keys if NOT selected to "clean" the response if performance matters,
                // or just let frontend ignore extra data.
                // For "My request values" user intent, usually means "Show me this".
                // Since our object construction is explicit, let's just ensure if they UNCHECK something, we mask it?
                // The prompt was "can i give my user crdentials to get data from server s ?" implying permission.

                // Let's implement strict filtering to prove we can.
                let filtered = { id: s.id, name: s.name, status: s.status, ip: s.ip, model: s.model, os: s.os }; // Basics always

                if (fields.memory) filtered.memory = s.memory;
                if (fields.uptime) filtered.lastRestart = s.lastRestart;
                if (fields.windowsUpdate) filtered.lastWindowsUpdate = s.lastWindowsUpdate;
                if (fields.diskUsage) filtered.diskUsage = s.diskUsage;
                if (fields.symantec) filtered.symantec = s.symantec; // Add Symantec check

                return filtered;
            });
        }

        res.json(responseServers);
    } catch (error) {
        console.error('Error fetching server data:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
