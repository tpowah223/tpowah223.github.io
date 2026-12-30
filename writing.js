// Builds the Writing page from the list in posts.js, grouped by year or by topic.

const container = document.getElementById("posts");
const buttons = {
    date: document.getElementById("by-date"),
    topic: document.getElementById("by-topic"),
};
const newestFirst = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));

function element(tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
}

function niceDate(date) {
    return new Date(date + "T00:00").toLocaleDateString("en-US",
        { year: "numeric", month: "long", day: "numeric" });
}

function show(order) {
    const groups = new Map();
    for (const post of newestFirst) {
        const heading = order === "topic" ? post.topic : post.date.slice(0, 4);
        if (!groups.has(heading)) groups.set(heading, []);
        groups.get(heading).push(post);
    }
    const headings = [...groups.keys()];
    if (order === "topic") headings.sort((a, b) => a.localeCompare(b));

    container.replaceChildren();
    for (const heading of headings) {
        const list = element("ul");
        list.className = "posts";
        for (const post of groups.get(heading)) {
            const item = element("li");
            const link = element("a", post.title);
            link.href = post.file;
            const details = element("p", niceDate(post.date) + ", " + post.topic);
            details.className = "details";
            item.append(link, details, element("p", post.summary));
            list.append(item);
        }
        container.append(element("h2", heading), list);
    }
    for (const key in buttons) buttons[key].setAttribute("aria-pressed", key === order);
}

// The choice is kept in the address, so the back button returns to the same view.
for (const key in buttons) {
    buttons[key].addEventListener("click", () => {
        history.replaceState(null, "", "#" + key);
        show(key);
    });
}
show(location.hash === "#topic" ? "topic" : "date");
