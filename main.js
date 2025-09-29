const BASE_URL = "http://localhost:3000/tasks";

let tasks = [];

const taskList = document.querySelector("#task-list");
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");

async function fetchTasks() {
    try {
        const res = await fetch(BASE_URL);
        tasks = await res.json();
        renderTasks();
    } catch (error) {
        console.error("Error fetching tasks:", error);
    }
}

async function createTasks(task) {
    try {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(task),
        });
        const newTask = await res.json();
        tasks.push(newTask);
        renderTasks();
    } catch (error) {
        console.error("Error creating task:", error);
    }
}

async function updateTask(id, updatedTask) {
    try {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(updatedTask),
        });
        const updateTasks = await res.json();
        const taskIndex = tasks.findIndex((task) => task.id === updateTasks.id);
        tasks[taskIndex] = updateTasks;
        renderTasks();
    } catch (error) {
        console.error("Error updating task:", error);
    }
}

async function deleteTask(id) {
    try {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: "DELETE",
        });
        await res.json();
        const taskIndex = tasks.findIndex((task) => task.id === id);
        if (taskIndex === -1) return;
        tasks.splice(taskIndex, 1);
        renderTasks();
    } catch (error) {
        console.error("Error deleting task:", error);
    }
}

function escapeHTML(html) {
    const div = document.createElement("div");
    div.innerText = html;
    return div.innerHTML;
}

function isDuplicateTask(newTitle, excludeIndex = -1) {
    const foundTask = tasks.find((task, index) => {
        return (
            task.title.toLowerCase() === newTitle.toLowerCase() &&
            excludeIndex !== index
        );
    });
    return foundTask !== undefined;
}

async function handleTaskActions(e) {
    const taskItem = e.target.closest(".task-item");
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;
    const task = tasks.find((task) => task.id === taskId);

    if (e.target.closest(".edit")) {
        let newTitle = prompt("Enter the new task title:", task.title);
        if (newTitle === null) return;
        newTitle = newTitle.trim();
        if (!newTitle) return alert("Task title cannot be empty!");
        if (isDuplicateTask(newTitle, taskId)) {
            return alert(
                "Task with this title already exists! Please use a different task title!"
            );
        }
        await updateTask(taskId, {
            ...task,
            title: newTitle,
        });
        return;
    }

    if (e.target.closest(".done")) {
        await updateTask(taskId, {
            ...task,
            completed: !task.completed,
        });
        return;
    }

    if (e.target.closest(".delete")) {
        if (confirm(`Are you sure to delete "${task.title}"?`)) {
            await deleteTask(taskId);
        }
        return;
    }
}
// <- phải có ngoặc này đóng lại function

async function addTask(e) {
    e.preventDefault();

    const value = todoInput.value.trim();
    if (!value) return alert("Please write something !");
    if (isDuplicateTask(value)) {
        return alert(
            "Task with this title already exists! Please use a different task title!"
        );
    }

    await createTasks({
        title: value,
        completed: false,
    });

    todoInput.value = "";
}

function renderTasks() {
    if (tasks.length === 0) {
        taskList.innerHTML = "<li class='empty-message'>No task available</li>";
        return;
    }
    const html = tasks
        .map(
            (task) => `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${
                task.id
            }" ><span class="task-title">${escapeHTML(task.title)}</span>
        <div class="task-action">
            <button class="task-btn edit">Edit</button>
            <button class="task-btn done">${
                task.completed ? "Mark as undone" : "Mark as done"
            }</button>
            <button class="task-btn delete">Delete</button>
        </div>
    </li>`
        )
        .join("");

    taskList.innerHTML = html;
}

todoForm.addEventListener("submit", addTask);

taskList.addEventListener("click", handleTaskActions);

fetchTasks();
