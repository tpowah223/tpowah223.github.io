// Builds the scrolling Thought Exchange from the list in thoughts.js.

const ticker = document.getElementById("ticker");
const toggle = document.getElementById("ticker-toggle");

function makeList() {
    const list = document.createElement("ul");
    for (const { symbol, text, change } of THOUGHTS) {
        const item = document.createElement("li");

        const name = document.createElement("b");
        name.textContent = symbol;

        const move = document.createElement("span");
        move.className = change < 0 ? "down" : "up";
        move.textContent = (change < 0 ? "▼ " : "▲ ") + Math.abs(change).toFixed(1) + "%";

        item.append(name, " " + text + " ", move);
        list.append(item);
    }
    return list;
}

// Two identical halves slide left by exactly one half, so the loop has no visible
// jump. Each half repeats the list enough times to cover a very wide screen.
const track = document.createElement("div");
track.className = "track";
ticker.append(track);

const first = makeList();
track.append(first);
const listWidth = first.offsetWidth;
const copiesPerHalf = Math.max(1, Math.ceil(4000 / listWidth));

for (let i = 1; i < copiesPerHalf * 2; i++) {
    const copy = makeList();
    copy.setAttribute("aria-hidden", "true"); // screen readers hear the list once
    track.append(copy);
}

const PIXELS_PER_SECOND = 60;
track.style.animationDuration = (listWidth * copiesPerHalf) / PIXELS_PER_SECOND + "s";

toggle.addEventListener("click", () => {
    const paused = ticker.classList.toggle("paused");
    toggle.textContent = paused ? "Resume trading" : "Halt trading";
});
