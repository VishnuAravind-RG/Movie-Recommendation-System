// Shared by the Flask results table and the offline fixture.
function createWatchlist(root, storage = () => window.localStorage) {
    const key = "movie-world.watchlist.v1";
    const movies = new Map();
    let memoryOnly = false;
    function normalize(id, title) {
        if (typeof id !== "string" && !Number.isSafeInteger(id)) return null;
        if (!String(id).trim() || typeof title !== "string" || !title.trim()) return null;
        return [String(id).trim(), title.trim()];
    }
    try {
        const saved = JSON.parse(storage().getItem(key) ?? "[]");
        if (!Array.isArray(saved)) throw new Error("Invalid list");
        for (const item of saved) {
            const entry = Array.isArray(item) && normalize(item[0], item[1]);
            if (!entry) throw new Error("Invalid movie");
            movies.set(...entry);
        }
    } catch {
        movies.clear();
        memoryOnly = true;
    }

    const heading = document.createElement("h2");
    heading.tabIndex = -1;
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const list = document.createElement("ol");
    root.replaceChildren(heading, status, list);

    function updateButton(button) {
        const active = movies.has(button.dataset.watchId);
        button.textContent = active ? "Remove" : "Save";
        button.setAttribute("aria-label", button.textContent + " " + button.dataset.watchTitle);
    }

    function render(message) {
        heading.textContent = "Watchlist (" + movies.size + ")";
        status.textContent = (memoryOnly ? "Storage unavailable or damaged. Changes last only on this page. " : "")
            + message + (movies.size ? "" : " Save a movie from results to get started.");
        list.replaceChildren();
        for (const [id, title] of movies) {
            const row = document.createElement("li");
            row.append(title + " ");
            const button = makeButton(id, title);
            row.append(button);
            list.append(row);
        }
        document.querySelectorAll("button[data-watch-id]").forEach(updateButton);
    }

    function makeButton(id, title) {
        const button = document.createElement("button");
        button.type = "button";
        const entry = normalize(id, title);
        if (!entry) {
            button.disabled = true;
            button.textContent = "Unavailable";
            return button;
        }
        button.dataset.watchId = entry[0];
        button.dataset.watchTitle = entry[1];
        updateButton(button);
        button.addEventListener("click", () => {
            const inList = list.contains(button);
            const removed = movies.delete(entry[0]);
            if (!removed) movies.set(...entry);
            if (!memoryOnly) {
                try {
                    storage().setItem(key, JSON.stringify([...movies]));
                } catch {
                    memoryOnly = true;
                }
            }
            render((removed ? "Removed " : "Saved ") + entry[1] + ".");
            if (inList) heading.focus();
        });
        return button;
    }
    render("");
    return makeButton;
}

const watchButton = createWatchlist(document.getElementById("watchlist"));
