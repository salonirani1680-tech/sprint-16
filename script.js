
const input = document.getElementById("inputText");
const polishBtn = document.getElementById("polishBtn");

let selectedTool = "improve";
let history = [];

const toolNames = {
    improve: "IMPROVED TEXT",
    grammar: "GRAMMAR CORRECTED",
    summarize: "SUMMARY",
    expand: "EXPANDED TEXT"
};

// Word and character counter
input.addEventListener("input", () => {
    const text = input.value.trim();
    const words = text ? text.split(/\s+/).length : 0;

    document.getElementById("wordCount").textContent =
        words + " words";

    document.getElementById("charCount").textContent =
        input.value.length + " characters";
});

// Select writing tool
document.querySelectorAll(".tool").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".tool").forEach(btn =>
            btn.classList.remove("selected")
        );

        button.classList.add("selected");
        selectedTool = button.dataset.tool;
    });
});

// Basic grammar corrections
function correctGrammar(text) {
    let result = text.trim();

    const corrections = [
        [/\bi\b/g, "I"],
        [/\bim\b/gi, "I'm"],
        [/\bdont\b/gi, "don't"],
        [/\bcant\b/gi, "can't"],
        [/\bwont\b/gi, "won't"],
        [/\bteh\b/gi, "the"],
        [/\bthier\b/gi, "their"],
        [/\bu\b/g, "you"],
        [/\bur\b/g, "your"]
    ];

    corrections.forEach(([pattern, replacement]) => {
        result = result.replace(pattern, replacement);
    });

    result = result.replace(/\s+/g, " ");
    result = result.replace(/\s+([,.!?])/g, "$1");

    result = result.replace(/(^|[.!?]\s+)([a-z])/g,
        (match, start, letter) => start + letter.toUpperCase()
    );

    if (result && !/[.!?]$/.test(result)) {
        result += ".";
    }

    return result;
}

// Apply tone
function applyTone(text, tone) {
    let result = text;

    if (tone === "professional") {
        result = result.replace(/\bhey\b/gi, "Hello");
        result = result.replace(/\bwanna\b/gi, "would like to");
        result = result.replace(/please let me know/gi,
            "I would appreciate your response");
    }

    if (tone === "formal") {
        result = result.replace(/\bdon't\b/gi, "do not");
        result = result.replace(/\bcan't\b/gi, "cannot");
        result = result.replace(/\bthanks\b/gi, "Thank you");
    }

    if (tone === "friendly") {
        result = result.replace(/\bDear\b/g, "Hi");
        result = result.replace(/\bI would like to\b/gi,
            "I'd love to");
    }

    if (tone === "confident") {
        result = result.replace(/\bI think I can\b/gi,
            "I am confident I can");
        result = result.replace(/\bmaybe\b/gi, "I believe");
    }

    if (tone === "simple") {
        result = result.replace(/\butilize\b/gi, "use");
        result = result.replace(/\bassistance\b/gi, "help");
        result = result.replace(/\bapproximately\b/gi, "about");
    }

    return result;
}

// Main text transformation
function polishText(text) {
    let result = correctGrammar(text);

    const tone = document.getElementById("tone").value;
    const length = document.getElementById("length").value;

    if (selectedTool === "improve") {
        result = applyTone(result, tone);

        if (length === "detailed") {
            result += "\n\nPlease feel free to contact me for any additional information.";
        }
    }

    else if (selectedTool === "grammar") {
        result = applyTone(result, tone);
    }

    else if (selectedTool === "summarize") {
        const sentences = result.match(/[^.!?]+[.!?]?/g) || [result];
        const limit = length === "concise" ? 1 : 2;
        result = sentences.slice(0, limit).join(" ").trim();
    }

    else if (selectedTool === "expand") {
        result = applyTone(result, tone);
        result += "\n\nThis also helps communicate the main idea more clearly and makes the message easier to understand.";
    }

    if (length === "concise" && selectedTool === "improve") {
        result = result.replace(/\bin order to\b/gi, "to");
    }

    return result;
}

// Display notification
function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

// Polish button
polishBtn.addEventListener("click", () => {
    const text = input.value.trim();

    if (!text) {
        showToast("Please enter some text first!");
        input.focus();
        return;
    }

    polishBtn.disabled = true;
    polishBtn.textContent = "Polishing...";

    setTimeout(() => {
        const result = polishText(text);

        document.getElementById("outputText").textContent = result;
        document.getElementById("resultType").textContent =
            toolNames[selectedTool];

        const wordCount = result.trim().split(/\s+/).length;

        document.getElementById("resultCount").textContent =
            wordCount + " words";

        document.getElementById("emptyState").classList.add("hidden");
        document.getElementById("resultArea").classList.remove("hidden");

        // Save in local history
        history.unshift({
            input: text,
            output: result,
            tool: toolNames[selectedTool],
            date: new Date().toLocaleString()
        });

        renderHistory();

        polishBtn.disabled = false;
        polishBtn.innerHTML = "✦ Polish My Text →";

        showToast("Your text has been polished!");
    }, 350);
});

// Render history
function renderHistory() {
    const recent = document.getElementById("recentList");
    const historyList = document.getElementById("historyList");

    if (!history.length) return;

    recent.innerHTML = "";
    historyList.innerHTML = "";

    history.forEach((item, index) => {
        const safeTitle = escapeHTML(item.input.slice(0, 55));

        const recentItem = document.createElement("div");
        recentItem.className = "history-item";

        const title = document.createElement("strong");
        title.textContent = safeTitle;

        const openButton = document.createElement("button");
        openButton.textContent = "Open Draft";
        openButton.addEventListener("click", () => loadHistory(index));

        recentItem.append(title, openButton);
        recent.appendChild(recentItem);

        const historyItem = recentItem.cloneNode(false);
        const historyTitle = document.createElement("strong");
        historyTitle.textContent = safeTitle;

        const historyButton = document.createElement("button");
        historyButton.textContent = "Open Draft";
        historyButton.addEventListener("click", () => loadHistory(index));

        historyItem.append(historyTitle, historyButton);
        historyList.appendChild(historyItem);
    });
}

// Safe HTML helper
function escapeHTML(text) {
    return text.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Load previous draft
function loadHistory(index) {
    const item = history[index];

    input.value = item.input;
    document.getElementById("outputText").textContent = item.output;

    document.getElementById("resultType").textContent = item.tool;
    document.getElementById("resultCount").textContent =
        item.output.trim().split(/\s+/).length + " words";

    document.getElementById("emptyState").classList.add("hidden");
    document.getElementById("resultArea").classList.remove("hidden");

    input.dispatchEvent(new Event("input"));

    showPage("writer");
}

// Copy result
document.getElementById("copyBtn").addEventListener("click", async () => {
    const text = document.getElementById("outputText").textContent;

    try {
        await navigator.clipboard.writeText(text);
        showToast("Text copied successfully!");
    } catch {
        showToast("Clipboard access is not available.");
    }
});

// Use result as input
document.getElementById("useBtn").addEventListener("click", () => {
    input.value = document.getElementById("outputText").textContent;
    input.dispatchEvent(new Event("input"));
    input.focus();

    showToast("Result added to your draft!");
});

// Clear editor
document.getElementById("clearBtn").addEventListener("click", () => {
    input.value = "";
    input.dispatchEvent(new Event("input"));

    document.getElementById("resultArea").classList.add("hidden");
    document.getElementById("emptyState").classList.remove("hidden");

    showToast("Editor cleared!");
});

// Theme toggle
document.getElementById("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "polishai-theme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
});

if (localStorage.getItem("polishai-theme") === "dark") {
    document.body.classList.add("dark");
}

// Navigation
function showPage(page) {
    document.getElementById("writerPage").classList.toggle(
        "hidden", page !== "writer"
    );

    document.getElementById("historyPage").classList.toggle(
        "hidden", page !== "history"
    );

    document.querySelectorAll(".nav").forEach(button => {
        button.classList.toggle(
            "active", button.dataset.page === page
        );
    });
}

document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.getElementById("historyLink").addEventListener("click", () => {
    showPage("history");
});
