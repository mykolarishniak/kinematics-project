const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let graphs = [];
let currentScale = 4;
let originX, originY;
const MARGIN = 60;

function initCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    if (graphs.length === 0) {
        originX = canvas.width / 2;
        originY = canvas.height / 2;
    }
}

function getValue(id) {
    const el = document.getElementById(id);
    return el ? parseFloat(el.value) || 0 : 0;
}

function drawScene() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let stepMeters = 50;
    if (currentScale < 1.5) stepMeters = 100;
    if (currentScale < 0.5) stepMeters = 500;
    const stepPx = stepMeters * currentScale;

    ctx.beginPath();
    ctx.strokeStyle = '#a3d1a3';
    ctx.lineWidth = 1;
    for (let x = originX % stepPx; x < canvas.width; x += stepPx) {
        ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height);
    }
    for (let y = originY % stepPx; y < canvas.height; y += stepPx) {
        ctx.moveTo(0, y); ctx.lineTo(canvas.width, y);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.moveTo(0, originY); ctx.lineTo(canvas.width, originY);
    ctx.moveTo(originX, 0); ctx.lineTo(originX, canvas.height);
    ctx.stroke();

    ctx.fillStyle = '#888';
    ctx.font = '10px Arial';
    for (let x = originX % stepPx; x < canvas.width; x += stepPx) {
        let val = Math.round((x - originX) / currentScale);
        if (val !== 0) ctx.fillText(val, x + 2, originY + 15);
    }
    for (let y = originY % stepPx; y < canvas.height; y += stepPx) {
        let val = Math.round((originY - y) / currentScale);
        if (val !== 0) ctx.fillText(val, originX + 5, y - 2);
    }

    graphs.forEach(graph => {
        ctx.fillStyle = graph.color;
        for (let i = 0; i < graph.visibleCount; i++) {
            const p = graph.allPoints[i];
            ctx.beginPath();
            ctx.arc(originX + p.x * currentScale, originY - p.y * currentScale, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    });

}

function checkBounds() {
    let needsZoomOut = false;

    graphs.forEach(graph => {
        if (graph.visibleCount > 0) {
            const p = graph.allPoints[graph.visibleCount - 1];
            const px = originX + p.x * currentScale;
            const py = originY - p.y * currentScale;

            if (px > canvas.width - MARGIN || px < MARGIN ||
                py < MARGIN || py > canvas.height - MARGIN) {
                needsZoomOut = true;
            }
        }
    });

    if (needsZoomOut) {
        currentScale *= 0.98;
    }
}

function animate() {
    let stillAnimating = false;

    graphs.forEach(graph => {
        if (graph.visibleCount < graph.allPoints.length) {
            graph.visibleCount++;
            stillAnimating = true;
        }
    });

    checkBounds();
    drawScene();

    if (stillAnimating || currentScale < 4) {
        requestAnimationFrame(animate);
    }
}

document.getElementById('addBtn').onclick = () => {
    const alphaRad = getValue('alpha') * Math.PI / 180;
    const x0 = getValue('x0');
    const y0 = getValue('y0');
    const v0 = getValue('v0');
    const a = getValue('a');

    let points = [];
    for (let i = 0; i < 60; i++) {
        const t = i * 0.5;
        const x = x0 + (v0 * Math.cos(alphaRad) * t) + (0.5 * a * t * t * Math.cos(alphaRad));
        const y = y0 + (v0 * Math.sin(alphaRad) * t) + (0.5 * a * t * t * Math.sin(alphaRad));
        points.push({x, y});
    }

    graphs.push({
        allPoints: points,
        visibleCount: 0,
        color: document.getElementById('graphColor').value
    });

    animate();
};

document.getElementById('clearBtn').onclick = () => {
    graphs = [];
    currentScale = 4;
    initCanvas();
    drawScene();
};

initCanvas();
drawScene();
window.onresize = () => { initCanvas(); drawScene(); };
