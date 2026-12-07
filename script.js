const STORAGE_KEY = "study-mission-lite-tasks";
const taskForm = document.querySelector("#task-form");
const taskNameInput = document.querySelector("#task-name");
const dueDateInput = document.querySelector("#due-date");
const dueTimeInput = document.querySelector("#due-time");
const taskList = document.querySelector("#task-list");
const taskProgress = document.querySelector("#task-progress");
const taskProgressFill = document.querySelector("#task-progress-fill");
const taskProgressLabel = document.querySelector("#task-progress-label");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const currentDateTime = document.querySelector("#current-datetime");
const themeToggle = document.querySelector("#theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "Use light mode" : "Use dark mode";
  themeColor.content = theme === "dark" ? "#1b1d23" : "#f5f7fb";
}

function updateCurrentDateTime() {
  const now = new Date();
  currentDateTime.dateTime = now.toISOString();
  currentDateTime.textContent = now.toLocaleString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

function isOverdue(dueDate, dueTime) {
  if (!dueDate) return false;

  const [year, month, day] = dueDate.split("-").map(Number);
  const [hours, minutes] = dueTime ? dueTime.split(":").map(Number) : [23, 59];
  const due = new Date(year, month - 1, day, hours, minutes, dueTime ? 0 : 59, dueTime ? 0 : 999);

  return due < new Date();
}

function formatDueTime(dueTime) {
  const [hours, minutes] = dueTime.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDueDate(dueDate, dueTime) {
  if (!dueDate) {
    return dueTime ? `No due date · ${formatDueTime(dueTime)}` : "No due date";
  }

  const [year, month, day] = dueDate.split("-").map(Number);
  const formattedDate = new Date(year, month - 1, day).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  return dueTime ? `${formattedDate} · ${formatDueTime(dueTime)}` : formattedDate;
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.dueDate) return b.dueDate ? 1 : 0;
    if (!b.dueDate) return -1;
    const aDeadline = `${a.dueDate}T${a.dueTime || "23:59"}`;
    const bDeadline = `${b.dueDate}T${b.dueTime || "23:59"}`;
    return aDeadline.localeCompare(bDeadline);
  });
  const completedCount = tasks.filter((task) => task.completed).length;
  const progressPercent = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  taskCount.textContent = `${completedCount} of ${tasks.length} done`;
  taskProgress.setAttribute("aria-valuenow", progressPercent);
  taskProgress.setAttribute("aria-valuetext", `${completedCount} of ${tasks.length} done`);
  taskProgressFill.style.width = `${progressPercent}%`;
  taskProgressLabel.textContent = `${progressPercent}%`;
  emptyState.hidden = tasks.length > 0;
  taskList.replaceChildren();

  for (const task of sortedTasks) {
    const item = document.createElement("li");
    item.className = "task-item";
    if (task.completed) item.classList.add("completed");
    if (!task.completed && isOverdue(task.dueDate, task.dueTime)) item.classList.add("overdue");

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as done`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    const due = document.createElement("span");
    due.className = "task-due";
    due.textContent = formatDueDate(task.dueDate, task.dueTime);

    details.append(name, due);
    item.append(checkbox, details);
    taskList.append(item);
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = taskNameInput.value.trim();
  if (!name) return;

  tasks.push({
    name,
    dueDate: dueDateInput.value,
    dueTime: dueTimeInput.value,
    completed: false,
  });

  saveTasks();
  taskForm.reset();
  renderTasks();
  taskNameInput.focus();
});

renderTasks();
applyTheme(localStorage.getItem("study-mission-lite-theme") === "light" ? "light" : "dark");
updateCurrentDateTime();
setInterval(updateCurrentDateTime, 1000);

themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  localStorage.setItem("study-mission-lite-theme", theme);
});
