// app.js - shared logic

const CLASSROOMS = ['Room A', 'Room B', 'Room C'];

// ── User state ──────────────────────────────────────────────
function loadUser() {
    try {
        return JSON.parse(localStorage.getItem('gameLeaderboardUser')) || null;
    } catch {
        return null;
    }
}

function saveUser(user) {
    if (user) localStorage.setItem('gameLeaderboardUser', JSON.stringify(user));
    else localStorage.removeItem('gameLeaderboardUser');
}

// ── Data helpers ─────────────────────────────────────────────
function games() {
    return dataSdk.getAll().filter(r => r.type === 'game');
}

function scores() {
    return dataSdk.getAll().filter(r => r.type === 'score');
}

function slugify(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function calcPoints(gameSlug) {
    const gs = scores().filter(s => s.game_slug === gameSlug);
    const validScores = gs.filter(s => s.score !== null && s.score !== undefined && s.score !== '');
    if (validScores.length === 0) return gs.map(s => ({ ...s, points: 0, hasData: false }));
    const max = Math.max(...validScores.map(s => parseFloat(s.score) || 0), 0);
    return gs.map(s => {
        if (s.score === null || s.score === undefined || s.score === '') {
            return { ...s, points: 0, hasData: false };
        }
        const score = parseFloat(s.score) || 0;
        return { ...s, points: max > 0 ? (score / max) * 10 : 0, hasData: true };
    });
}

function overallRanking() {
    const totals = {};
    CLASSROOMS.forEach(c => totals[c] = 0);
    games().forEach(g => {
        calcPoints(g.game_slug).forEach(s => {
            if (totals[s.classroom] !== undefined) totals[s.classroom] += s.points;
        });
    });
    return Object.entries(totals)
        .map(([c, p]) => ({ classroom: c, points: p }))
        .sort((a, b) => b.points - a.points);
}

// ── Modal ────────────────────────────────────────────────────
function showModal(content) {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.innerHTML = content;
    backdrop.classList.add('active');
}

function hideModal() {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.remove('active');
    backdrop.innerHTML = '';
}

// ── Nav: highlight active page & show login state ────────────
function initNav() {
    const currentUser = loadUser();
    const loginLink = document.getElementById('login-link');
    if (loginLink && currentUser) {
        loginLink.textContent = currentUser.admin ? 'Admin ✓' : currentUser.classroom + ' ✓';
    }
}

document.addEventListener('DOMContentLoaded', initNav);
