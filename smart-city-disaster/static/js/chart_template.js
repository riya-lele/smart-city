// chart_template.js — Member 1
// Reusable Chart.js line-chart helper. Members 2 (and anyone else)
// build charts by calling createLiveChart() once, then updateLiveChart()
// on each poll — no need to touch Chart.js config directly.

function createLiveChart(canvasId, label, color) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: label,
                data: [],
                borderColor: color,
                backgroundColor: color + '33',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            animation: false,
            scales: {
                x: { display: true },
                y: { beginAtZero: true }
            }
        }
    });
}

function updateLiveChart(chart, newLabel, newValue, maxPoints = 15) {
    chart.data.labels.push(newLabel);
    chart.data.datasets[0].data.push(newValue);

    if (chart.data.labels.length > maxPoints) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }
    chart.update();
}
