const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const vertices = JSON.parse(canvas.dataset.vertices || "[]");
const point = JSON.parse(canvas.dataset.point || "null");

const padding = 20;
const unitSize = 25; 

function getRange() {
    let xs = [0];
    let ys = [0];

    if (vertices.length > 0) {
        xs = xs.concat(vertices.map(v => v[0]));
        ys = ys.concat(vertices.map(v => v[1]));
    }

    if (point) {
        xs.push(point[0]);
        ys.push(point[1]);
    }

    const maxAbsX = Math.max(...xs.map(v => Math.abs(v)));
    const maxAbsY = Math.max(...ys.map(v => Math.abs(v)));

    return {
        rangeX: Math.ceil(maxAbsX),
        rangeY: Math.ceil(maxAbsY)
    };
}

function resizeCanvas(rangeX, rangeY) {
    const width = (rangeX * 2) * unitSize + 2 * padding;
    const height = (rangeY * 2) * unitSize + 2 * padding;

    canvas.width = Math.max(width, 300);
    canvas.height = Math.max(height, 300);

    const parent = canvas.parentElement;
    if (parent) {
        parent.style.overflow = "auto";
    }
}

function drawAxes(rangeX, rangeY, originX, originY) {
    ctx.strokeStyle = "#999";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(canvas.width, originY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, canvas.height);
    ctx.stroke();

    ctx.fillStyle = "#555";
    ctx.font = "12px Arial";

    ctx.fillText("0", originX + 4, originY - 4);

    for (let x = -rangeX; x <= rangeX; x++) {
        if (x === 0) continue;
        const cx = originX + x * unitSize;

        ctx.beginPath();
        ctx.moveTo(cx, originY - 4);
        ctx.lineTo(cx, originY + 4);
        ctx.stroke();

        ctx.fillText(x.toString(), cx + 2, originY - 6);
    }

    for (let y = -rangeY; y <= rangeY; y++) {
        if (y === 0) continue;
        const cy = originY - y * unitSize;

        ctx.beginPath();
        ctx.moveTo(originX - 4, cy);
        ctx.lineTo(originX + 4, cy);
        ctx.stroke();

        ctx.fillText(y.toString(), originX + 6, cy - 2);
    }
}

function draw() {
    const { rangeX, rangeY } = getRange();

    resizeCanvas(rangeX, rangeY);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const originX = Math.floor(canvas.width / 2);
    const originY = Math.floor(canvas.height / 2);

    drawAxes(rangeX, rangeY, originX, originY);

    if (vertices.length === 0) return;

    function transform(v) {
        return [
            originX + v[0] * unitSize,
            originY - v[1] * unitSize
        ];
    }

    ctx.beginPath();
    let [x0, y0] = transform(vertices[0]);
    ctx.moveTo(x0, y0);
    for (let i = 1; i < vertices.length; i++) {
        const [x, y] = transform(vertices[i]);
        ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(0, 100, 255, 0.1)";
    ctx.fill();
    ctx.strokeStyle = "#0066ff";
    ctx.lineWidth = 2;
    ctx.stroke();


    if (point) {
        const [px, py] = transform(point);
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ff3b30";
        ctx.fill();
    }
}

draw();

//broj tjemena
const nInput = document.querySelector('input[name="n"]');
const verticesTextarea = document.querySelector('textarea[name="vertices"]');

function limitVerticesLines() {
    const n = parseInt(nInput.value, 10);
    if (!n || n <= 0) return;

    let lines = verticesTextarea.value.split(/\r?\n/);

    if (lines.length > n) {
        lines = lines.slice(0, n);
        verticesTextarea.value = lines.join("\n");
    }
}

if (nInput && verticesTextarea) {
    verticesTextarea.addEventListener("input", limitVerticesLines);
    nInput.addEventListener("input", limitVerticesLines);
}

//tjemena
function sanitizeVerticesInput(text) {
    const lines = text.split(/\r?\n/);
    const cleaned = lines.map(line => {
        let s = line.replace(/[^0-9.\- ]/g, "");

        const firstSpace = s.indexOf(" ");
        if (firstSpace !== -1) {
            s = s.slice(0, firstSpace) + " " + s.slice(firstSpace + 1).replace(/ /g, "");
        }

        const parts = s.split(" ");
        const fixPart = (p) => {
            if (p.length > 1) {
                p = p[0] === "-" ? "-" + p.slice(1).replace(/-/g, "") : p.replace(/-/g, "");
            }
            const dot = p.indexOf(".");
            if (dot !== -1) {
                p = p.slice(0, dot + 1) + p.slice(dot + 1).replace(/\./g, "");
            }
            return p;
        };

        if (parts.length > 0) parts[0] = fixPart(parts[0]);
        if (parts.length > 1) parts[1] = fixPart(parts[1]);

        if (parts.length === 2 && parts[1] === "") {
            return parts[0] + " ";
        }

        return parts.slice(0, 2).join(" ");
    });

    return cleaned.join("\n");
}

if (verticesTextarea) {
    verticesTextarea.addEventListener("input", () => {
        const start = verticesTextarea.selectionStart;
        const end = verticesTextarea.selectionEnd;

        const sanitized = sanitizeVerticesInput(verticesTextarea.value);
        verticesTextarea.value = sanitized;

        verticesTextarea.setSelectionRange(start, end);
    });
}

//tacka 
const pxInput = document.querySelector('input[name="px"]');
const pyInput = document.querySelector('input[name="py"]');

function sanitizePointValue(value) {
    let s = value.replace(/[^0-9.]/g, "");
    const dot = s.indexOf(".");
    if (dot !== -1) {
        s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "");
    }
    return s;
}

function attachPointSanitizer(inputEl) {
    if (!inputEl) return;
    inputEl.addEventListener("input", () => {
        const start = inputEl.selectionStart;
        const end = inputEl.selectionEnd;

        const sanitized = sanitizePointValue(inputEl.value);
        inputEl.value = sanitized;

        inputEl.setSelectionRange(start, end);
    });
}

attachPointSanitizer(pxInput);
attachPointSanitizer(pyInput);

//konveksnost
const form = document.querySelector("form");

function parseVertices(text) {
    return text
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
        .map(line => line.split(" ").map(Number))
        .filter(parts => parts.length === 2 && !parts.some(Number.isNaN));
}

function cross(o, a, b) {
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

function isConvex(points) {
    if (points.length < 3) return false;

    let sign = 0;
    const n = points.length;

    for (let i = 0; i < n; i++) {
        const o = points[i];
        const a = points[(i + 1) % n];
        const b = points[(i + 2) % n];
        const c = cross(o, a, b);

        if (c === 0) continue;
        if (sign === 0) sign = Math.sign(c);
        else if (Math.sign(c) !== sign) return false;
    }

    return sign !== 0;
}

if (form && verticesTextarea) {
    form.addEventListener("submit", (e) => {
        const pts = parseVertices(verticesTextarea.value);
        if (!isConvex(pts)) {
            e.preventDefault();
            alert("Mnogougao mora biti konveksan.");
        }
    });
}

//reset 
const resetBtn = document.getElementById("resetBtn");

if (resetBtn) {
    resetBtn.addEventListener("click", () => {
        window.location.href = "/";
    });
}