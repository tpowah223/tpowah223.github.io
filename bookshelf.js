// Turns the list in books.js into spines on the shelf.

const shelf = document.getElementById("books");
const HEIGHTS = [286, 262, 274, 248, 292, 268]; // repeated in order; style.css scales them
const WIDTHS = [62, 50, 44, 52, 46, 54];

function isDark(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return 0.299 * r + 0.587 * g + 0.114 * b < 135;
}

BOOKS.forEach(({ title, author, color }, i) => {
    const book = document.createElement("li");
    book.style.setProperty("--h", HEIGHTS[i % HEIGHTS.length]);
    book.style.setProperty("--w", WIDTHS[i % WIDTHS.length]);
    book.style.backgroundColor = color;
    book.style.color = isDark(color) ? "#fff1e0" : "#24100c";

    const name = document.createElement("cite");
    name.textContent = title;
    const by = document.createElement("span");
    by.textContent = author;

    book.append(name, by);
    shelf.append(book);
});
