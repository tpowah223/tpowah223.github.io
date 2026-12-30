// Newton's cradle. Each marble is a link: click to open the page, drag to swing.
//
// The physics shortcut: when two equal masses collide elastically they trade
// velocities, which looks exactly like the two passing through each other. So we
// swing four independent pendulums that ignore one another, then sort them by
// position and hand the leftmost to marble 1, the next to marble 2, and so on.

const cradle = document.getElementById("cradle");
const marbles = [...cradle.querySelectorAll(".marble")].map(link => {
    const ball = link.querySelector("circle");
    return { link, x: Number(ball.getAttribute("cx")), angle: 0, speed: 0 };
});

const PIVOT_Y = 24;       // where the strings attach, matches index.html
const GRAVITY = 23;       // gravity divided by string length
const FRICTION = 0.35;    // bigger settles sooner
const MAX_ANGLE = 0.38;   // radians, keeps the marbles inside the frame
const STEP = 1 / 240;     // seconds of physics per step

let held = null;          // index of the marble being held, or null
let holdAngle = 0;
let running = false;
let lastTime = 0;
let touched = false;      // true once a visitor grabs a marble

function step() {
    for (const m of marbles) {
        const friction = held === null ? FRICTION : 9;
        m.speed += (-GRAVITY * Math.sin(m.angle) - friction * m.speed) * STEP;
        m.angle += m.speed * STEP;
    }

    if (held === null) {
        const states = marbles
            .map(({ angle, speed }) => ({ angle, speed }))
            .sort((a, b) => a.angle - b.angle || a.speed - b.speed);
        marbles.forEach((m, i) => Object.assign(m, states[i]));
        return;
    }

    // A held marble follows the pointer and pushes its neighbors along.
    marbles[held].angle = holdAngle;
    marbles[held].speed = 0;
    for (let i = held - 1; i >= 0; i--) push(marbles[i], Math.min(marbles[i].angle, marbles[i + 1].angle));
    for (let i = held + 1; i < marbles.length; i++) push(marbles[i], Math.max(marbles[i].angle, marbles[i - 1].angle));
}

function push(marble, angle) {
    if (marble.angle === angle) return;
    marble.angle = angle;
    marble.speed = 0;
}

function draw() {
    for (const m of marbles) {
        const degrees = -m.angle * 180 / Math.PI;
        m.link.setAttribute("transform", `rotate(${degrees} ${m.x} ${PIVOT_Y})`);
    }
}

function frame(now) {
    const elapsed = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    for (let t = 0; t < elapsed; t += STEP) step();

    const still = marbles.every(m => Math.abs(m.angle) < 0.003 && Math.abs(m.speed) < 0.015);
    if (still && held === null) {
        marbles.forEach(m => { m.angle = 0; m.speed = 0; });
        running = false;
    }
    draw();
    if (running) requestAnimationFrame(frame);
}

function start() {
    if (running) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(frame);
}

function limit(angle) {
    return Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle));
}

// Dragging
function pointerAngle(event, marble) {
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(cradle.getScreenCTM().inverse());
    return Math.atan2(p.x - marble.x, Math.max(p.y - PIVOT_Y, 40));
}

marbles.forEach((marble, i) => {
    const link = marble.link;
    let startX = 0;
    let grip = 0;
    let dragged = false;

    link.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        touched = true;
        link.setPointerCapture(event.pointerId);
        startX = event.clientX;
        dragged = false;
        held = i;
        holdAngle = marble.angle;
        grip = marble.angle - pointerAngle(event, marble);
        start();
    });
    link.addEventListener("pointermove", event => {
        if (held !== i || !link.hasPointerCapture(event.pointerId)) return;
        if (Math.abs(event.clientX - startX) > 5) dragged = true;
        if (dragged) holdAngle = limit(pointerAngle(event, marble) + grip);
    });
    link.addEventListener("lostpointercapture", () => { if (held === i) held = null; });
    link.addEventListener("dragstart", event => event.preventDefault());
    link.addEventListener("click", event => {
        // Letting go after a drag should swing the marble, not open the page.
        // event.detail is 0 for keyboard clicks, which always open it.
        if (dragged && event.detail !== 0) event.preventDefault();
        dragged = false;
    });
});

// One swing on its own the first time the cradle scrolls into view, as a hint.
// Skipped for visitors whose device asks for less motion.
function demo() {
    const began = performance.now();
    held = 0;
    start();
    (function lift(now) {
        if (touched) return;
        const progress = Math.min(Math.max(now - began, 0) / 700, 1);
        holdAngle = -MAX_ANGLE * progress * (2 - progress);
        if (progress < 1) requestAnimationFrame(lift);
        else held = null;
    })(began);
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const watcher = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        watcher.disconnect();
        if (!touched) demo();
    }, { threshold: 0.6 });
    watcher.observe(cradle);
}
