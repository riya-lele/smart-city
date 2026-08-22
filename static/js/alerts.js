// alerts.js — Member 1
// Polls /api/alerts every 5s, updates the bell badge count + dropdown list.
// Shared across every page since it's loaded from base.html.

const SEVERITY_COLOR = {
    high: "text-red-600",
    medium: "text-orange-500",
    low: "text-slate-500"
};

async function pollAlerts() {
    try {
        const res = await fetch('/api/alerts');
        const alerts = await res.json();

        const badge = document.getElementById('alert-badge');
        const list = document.getElementById('alert-list');

        if (alerts.length > 0) {
            badge.textContent = alerts.length;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }

        list.innerHTML = alerts.map(a => `
            <li class="p-3 text-sm">
                <div class="font-medium ${SEVERITY_COLOR[a.severity] || 'text-slate-600'}">${a.message}</div>
                <div class="text-xs text-slate-400">${a.source_module} · ${a.timestamp}</div>
            </li>
        `).join('') || '<li class="p-3 text-sm text-slate-400">No alerts yet</li>';
    } catch (err) {
        console.error('Failed to poll alerts:', err);
    }
}

document.getElementById('alert-bell').addEventListener('click', () => {
    document.getElementById('alert-dropdown').classList.toggle('hidden');
});

pollAlerts();
setInterval(pollAlerts, 5000);
