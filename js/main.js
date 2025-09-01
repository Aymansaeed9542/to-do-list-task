// Smart To-Do App with DOM + Events + localStorage

const form = document.getElementById("add-form");
const input = document.getElementById("new-input");
const list = document.getElementById("todo-list");
const search = document.getElementById("search");
const stats = document.getElementById("stats");
const filters = document.querySelectorAll(".filter");
const clearBtn = document.getElementById("clear-completed");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
    document.dispatchEvent(new CustomEvent("items-changed"));
}

function renderTodos() {
    list.innerHTML = "";
    const filtered = todos.filter(t => {
        if (currentFilter === "active") return !t.completed;
        if (currentFilter === "completed") return t.completed;
        return true;
    }).filter(t => t.title.toLowerCase().includes(search.value.toLowerCase()));

    filtered.forEach(todo => {
        const li = document.createElement("li");
        li.className = "item" + (todo.completed ? " completed" : "");
        li.dataset.id = todo.id;

        li.innerHTML = `
      <input type="checkbox" ${todo.completed ? "checked" : ""} />
      <span class="title">${todo.title}</span>
      <div class="actions">
        <button class="icon-btn delete">🗑️</button>
      </div>
    `;

        list.appendChild(li);
    });

    updateStats();
}

function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;
    stats.textContent = `Total: ${total} | Active: ${active} | Completed: ${completed}`;
}

form.addEventListener("submit", e => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    todos.push({ id: Date.now(), title, completed: false });
    input.value = "";
    saveTodos();
    renderTodos();
});

list.addEventListener("click", e => {
    const id = e.target.closest(".item")?.dataset.id;
    if (!id) return;

    if (e.target.matches("input[type='checkbox']")) {
        const todo = todos.find(t => t.id == id);
        todo.completed = e.target.checked;
        saveTodos();
        renderTodos();
    }

    if (e.target.classList.contains("delete")) {
        todos = todos.filter(t => t.id != id);
        saveTodos();
        renderTodos();
    }
});

list.addEventListener("dblclick", e => {
    if (!e.target.classList.contains("title")) return;
    const id = e.target.closest(".item").dataset.id;
    const todo = todos.find(t => t.id == id);

    const inputEdit = document.createElement("input");
    inputEdit.type = "text";
    inputEdit.className = "edit-input";
    inputEdit.value = todo.title;
    e.target.replaceWith(inputEdit);
    inputEdit.focus();

    function finishEdit(save) {
        if (save) {
            todo.title = inputEdit.value.trim() || todo.title;
            saveTodos();
        }
        renderTodos();
    }

    inputEdit.addEventListener("keydown", ev => {
        if (ev.key === "Enter") finishEdit(true);
        if (ev.key === "Escape") finishEdit(false);
    });
    inputEdit.addEventListener("blur", () => finishEdit(true));
});

filters.forEach(btn => {
    btn.addEventListener("click", () => {
        filters.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

search.addEventListener("input", renderTodos);

clearBtn.addEventListener("click", () => {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    renderTodos();
});

// Keyboard shortcuts
document.addEventListener("keydown", e => {
    if (e.ctrlKey && e.key === "f") {
        e.preventDefault();
        search.focus();
    }
    if (e.key === "Escape") {
        search.value = "";
        renderTodos();
    }
});

document.addEventListener("items-changed", updateStats);

renderTodos();
