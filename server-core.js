const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const FILES = {
    feedback: path.join(DATA_DIR, 'feedback.json'),
    employees: path.join(DATA_DIR, 'employees.json'),
    users: path.join(DATA_DIR, 'users.json')
};

function ensureFiles() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
    if (!fs.existsSync(FILES.feedback)) fs.writeFileSync(FILES.feedback, JSON.stringify([]));
    if (!fs.existsSync(FILES.employees)) fs.writeFileSync(FILES.employees, JSON.stringify([]));
    if (!fs.existsSync(FILES.users)) {
        const seedUsers = [
            { username: 'admin', password: 'admin123', userType: 'admin' },
            { username: 'employee', password: 'employee123', userType: 'employee' }
        ];
        fs.writeFileSync(FILES.users, JSON.stringify(seedUsers));
    }
}

function readJson(file) {
    try {
        const raw = fs.readFileSync(file, 'utf-8');
        return JSON.parse(raw || '[]');
    } catch (e) {
        return [];
    }
}

function writeJson(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function send(res, status, body, headers = {}) {
    const baseHeaders = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    };
    res.writeHead(status, { ...baseHeaders, ...headers });
    res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function parseBody(req, cb) {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
        try { cb(null, data ? JSON.parse(data) : {}); } catch (e) { cb(e); }
    });
}

function handleFeedback(req, res, parts) {
    if (req.method === 'GET' && parts.length === 3) {
        const list = readJson(FILES.feedback).sort((a,b)=> new Date(b.date) - new Date(a.date));
        return send(res, 200, list);
    }
    if (req.method === 'POST' && parts.length === 3) {
        return parseBody(req, (err, fb) => {
            if (err) return send(res, 400, { error: 'Invalid JSON' });
            if (!fb || !fb.id || !fb.department || !fb.date) return send(res, 400, { error: 'Invalid payload' });
            const list = readJson(FILES.feedback);
            list.push({
                id: fb.id,
                name: fb.name || 'Anonymous',
                department: fb.department || 'Unknown',
                rating: Number(fb.rating) || 0,
                workEnvironment: Number(fb.questions?.workEnvironment) || 0,
                genderEquality: Number(fb.questions?.genderEquality) || 0,
                communication: Number(fb.questions?.communication) || 0,
                management: Number(fb.questions?.management) || 0,
                growth: Number(fb.questions?.growth) || 0,
                recommend: fb.recommend || 'No',
                improvement: fb.improvement || '',
                comments: fb.comments || '',
                date: fb.date,
                sentiment: fb.sentiment || 'neutral',
                status: fb.status || 'Pending'
            });
            writeJson(FILES.feedback, list);
            return send(res, 201, { ok: true });
        });
    }
    if (req.method === 'PUT' && parts.length === 4) {
        const id = decodeURIComponent(parts[3]);
        return parseBody(req, (err, fb) => {
            if (err) return send(res, 400, { error: 'Invalid JSON' });
            const list = readJson(FILES.feedback);
            const idx = list.findIndex(x => x.id === id);
            if (idx === -1) return send(res, 404, { error: 'Not found' });
            const updated = { ...list[idx], ...fb };
            list[idx] = updated;
            writeJson(FILES.feedback, list);
            return send(res, 200, { ok: true });
        });
    }
    if (req.method === 'DELETE' && parts.length === 4) {
        const id = decodeURIComponent(parts[3]);
        const list = readJson(FILES.feedback);
        const next = list.filter(x => x.id !== id);
        writeJson(FILES.feedback, next);
        return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'Method not allowed' });
}

function handleEmployees(req, res, parts) {
    if (req.method === 'GET' && parts.length === 3) {
        return send(res, 200, readJson(FILES.employees));
    }
    if (req.method === 'POST' && parts.length === 3) {
        return parseBody(req, (err, emp) => {
            if (err) return send(res, 400, { error: 'Invalid JSON' });
            if (!emp || !emp.id || !emp.name || !emp.department || !emp.role || !emp.email) return send(res, 400, { error: 'Invalid payload' });
            const rows = readJson(FILES.employees);
            rows.push({
                id: emp.id,
                name: emp.name,
                department: emp.department,
                role: emp.role,
                email: emp.email,
                status: emp.status || 'Active',
                joiningDate: emp.joiningDate || null,
                createdAt: new Date().toISOString(),
                updatedAt: null
            });
            writeJson(FILES.employees, rows);
            return send(res, 201, { ok: true });
        });
    }
    if (req.method === 'PUT' && parts.length === 4) {
        const id = decodeURIComponent(parts[3]);
        return parseBody(req, (err, emp) => {
            if (err) return send(res, 400, { error: 'Invalid JSON' });
            const rows = readJson(FILES.employees);
            const idx = rows.findIndex(x => x.id === id);
            if (idx === -1) return send(res, 404, { error: 'Not found' });
            rows[idx] = {
                ...rows[idx],
                name: emp.name,
                department: emp.department,
                role: emp.role,
                email: emp.email,
                status: emp.status,
                joiningDate: emp.joiningDate,
                updatedAt: new Date().toISOString()
            };
            writeJson(FILES.employees, rows);
            return send(res, 200, { ok: true });
        });
    }
    if (req.method === 'DELETE' && parts.length === 4) {
        const id = decodeURIComponent(parts[3]);
        const rows = readJson(FILES.employees).filter(x => x.id !== id);
        writeJson(FILES.employees, rows);
        return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'Method not allowed' });
}

function handleAuth(req, res, parts) {
    if (req.method === 'POST' && parts[3] === 'signup') {
        return parseBody(req, (err, user) => {
            if (err) return send(res, 400, { error: 'Invalid JSON' });
            const { username, password, userType } = user || {};
            if (!username || !password || !userType) return send(res, 400, { error: 'Invalid payload' });
            const users = readJson(FILES.users);
            if (users.some(u => u.username === username)) return send(res, 409, { error: 'Username exists' });
            users.push({ username, password, userType });
            writeJson(FILES.users, users);
            return send(res, 201, { ok: true });
        });
    }
    if (req.method === 'POST' && parts[3] === 'login') {
        return parseBody(req, (err, creds) => {
            if (err) return send(res, 400, { error: 'Invalid JSON' });
            const { username, password, userType } = creds || {};
            const users = readJson(FILES.users);
            const ok = users.some(u => u.username === username && u.password === password && u.userType === userType);
            if (!ok) return send(res, 401, { error: 'Invalid credentials' });
            return send(res, 200, { username, userType });
        });
    }
    return send(res, 405, { error: 'Method not allowed' });
}

ensureFiles();

const server = http.createServer((req, res) => {
    if (req.method === 'OPTIONS') {
        return send(res, 204, '');
    }
    const url = new URL(req.url, `http://localhost:${process.env.PORT || 3000}`);
    const parts = url.pathname.split('/');
    if (parts[1] !== 'api') return send(res, 404, { error: 'Not found' });
    if (parts[2] === 'feedback') return handleFeedback(req, res, parts);
    if (parts[2] === 'employees') return handleEmployees(req, res, parts);
    if (parts[2] === 'auth') return handleAuth(req, res, parts);
    return send(res, 404, { error: 'Not found' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`API server running at http://localhost:${PORT}`);
});