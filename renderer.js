const input =
    document.getElementById("taskInput");

const list =
    document.getElementById("taskList");

const categorySelect =
    document.getElementById("categorySelect");

const prioritySelect =
    document.getElementById("prioritySelect");

const dueDateInput =
    document.getElementById("dueDate");

const themeToggle =
    document.getElementById("themeToggle");

let tasks =
    JSON.parse(localStorage.getItem("tasks")) || [];

let draggedIndex = null;

/* Theme */

let savedTheme =
    localStorage.getItem("theme");

if (savedTheme === "dark") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀";
}

themeToggle.onclick = () => {

    document.body.classList.toggle("dark");

    const dark =
        document.body.classList.contains("dark");

    localStorage.setItem(
        "theme",
        dark ? "dark" : "light"
    );

    themeToggle.textContent =
        dark ? "☀" : "☾";
};

/* Save */

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}

/* Add */

function addTask() {

    const text =
        input.value.trim();

    if (!text) return;

    tasks.push({

        text,

        category:
            categorySelect.value,

        priority:
            prioritySelect.value,

        dueDate:
            dueDateInput.value,

        done: false
    });

    input.value = "";

    saveTasks();

    renderTasks();
}

/* Toggle */

function toggleTask(index) {

    tasks[index].done =
        !tasks[index].done;

    saveTasks();

    renderTasks();
}

/* Delete */

function deleteTask(index) {

    tasks.splice(index, 1);

    saveTasks();

    renderTasks();
}

/* Reorder */

function reorderTasks(from, to) {

    const moved =
        tasks.splice(from, 1)[0];

    tasks.splice(to, 0, moved);

    saveTasks();

    renderTasks();
}

/* Render */

function renderTasks() {

    list.innerHTML = "";

    const grouped = {};

    tasks.forEach((task, index) => {

        if (!grouped[task.category]) {
            grouped[task.category] = [];
        }

        grouped[task.category].push({
            ...task,
            index
        });
    });

    Object.keys(grouped).forEach(category => {

        const title =
            document.createElement("div");

        title.className =
            "category-title";

        title.textContent =
            category;

        list.appendChild(title);

        grouped[category].forEach(task => {

            const item =
                document.createElement("div");

            item.className =
                "task-item " + task.priority;

            item.draggable = true;

            /* Due Date */

            if (task.dueDate) {

                const today =
                    new Date()
                    .toISOString()
                    .split("T")[0];

                if (
                    task.dueDate < today &&
                    !task.done
                ) {
                    item.classList.add("overdue");
                }

                else if (
                    task.dueDate === today
                ) {
                    item.classList.add("today");
                }
            }

            /* Drag */

            item.addEventListener("dragstart", () => {

                draggedIndex = task.index;

                item.classList.add("dragging");
            });

            item.addEventListener("dragend", () => {

                item.classList.remove("dragging");
            });

            item.addEventListener("dragover", (e) => {

                e.preventDefault();

                item.classList.add("drag-over");
            });

            item.addEventListener("dragleave", () => {

                item.classList.remove("drag-over");
            });

            item.addEventListener("drop", () => {

                item.classList.remove("drag-over");

                reorderTasks(
                    draggedIndex,
                    task.index
                );
            });

            const text =
                document.createElement("span");

            text.className =
                "task-text " +
                (task.done ? "completed" : "");

            text.textContent =
                task.text;

            text.onclick =
                () => toggleTask(task.index);

            if (task.dueDate) {

                const due =
                    document.createElement("div");

                due.className = "due-date";

                due.textContent =
                    "Due: " + task.dueDate;

                text.appendChild(due);
            }

            const del =
                document.createElement("span");

            del.className = "delete";

            del.textContent = "✕";

            del.onclick =
                () => deleteTask(task.index);

            item.appendChild(text);

            item.appendChild(del);

            list.appendChild(item);
        });
    });
}

/* Enter Key */

input.addEventListener(
    "keypress",
    function(e) {

        if (e.key === "Enter") {
            addTask();
        }
    }
);

renderTasks();