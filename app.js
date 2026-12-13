const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("mini_tasks_v1") || "[]");
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("mini_tasks_v1", JSON.stringify(tasks));
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text: text,
    completed: false
  });

  saveTasks();
  taskInput.value = "";
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = task.completed ? "task-item completed" : "task-item";

    const leftDiv = document.createElement("div");
    leftDiv.className = "task-left";
    leftDiv.style.display = "inline-flex";
    leftDiv.style.alignItems = "center";
    leftDiv.style.gap = "8px";

    if (task.completed) {
      const checkSpan = document.createElement("span");
      checkSpan.textContent = "✓";
      checkSpan.style.color = "#16a34a";
      checkSpan.style.fontWeight = "bold";
      checkSpan.style.fontSize = "16px";
      leftDiv.appendChild(checkSpan);
    }

    const textSpan = document.createElement("span");
    textSpan.textContent = task.text;
    if (task.completed) {
      textSpan.style.textDecoration = "line-through";
      textSpan.style.color = "#16a34a";
    }
    leftDiv.appendChild(textSpan);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";
    actionsDiv.style.display = "inline-flex";
    actionsDiv.style.gap = "6px";
    actionsDiv.style.marginLeft = "10px";

    const statusBtn = document.createElement("button");
    statusBtn.type = "button";
    statusBtn.textContent = task.completed ? "✓ Completed" : "Pending";
    statusBtn.style.cursor = "pointer";
    statusBtn.style.fontWeight = "bold";
    statusBtn.style.padding = "4px 10px";
    statusBtn.style.borderRadius = "5px";

    if (task.completed) {
      statusBtn.style.color = "#15803d";
      statusBtn.style.backgroundColor = "#dcfce7";
      statusBtn.style.border = "1px solid #16a34a";
    } else {
      statusBtn.style.color = "#b45309";
      statusBtn.style.backgroundColor = "#fffbeb";
      statusBtn.style.border = "1px solid #d97706";
    }

    statusBtn.addEventListener("click", () => toggleTask(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.style.cursor = "pointer";
    deleteBtn.style.marginLeft = "4px";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actionsDiv.appendChild(statusBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(leftDiv);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
  });
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

renderTasks();
