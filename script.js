(() => {
  "use strict";

  const STORAGE_KEY = "taskflow.tasks.v1";
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const submitButton = document.getElementById("submit-btn");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const emptyTitle = document.getElementById("empty-title");
  const emptyDescription = document.getElementById("empty-description");
  const taskCount = document.getElementById("task-count");
  const totalCount = document.getElementById("total-count");
  const activeCount = document.getElementById("active-count");
  const completedCount = document.getElementById("completed-count");
  const filterButtons = document.querySelector(".filters");
  const clearCompletedButton = document.getElementById("clear-completed");
  const formHint = document.getElementById("form-hint");

  let tasks = loadTasks();
  let currentFilter = "all";
  let editingId = null;

  document.getElementById("today-label").textContent =
    new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date());

  function loadTasks() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(task =>
        task &&
        typeof task.id === "string" &&
        typeof task.text === "string" &&
        typeof task.completed === "boolean"
      );
    } catch (error) {
      console.warn("Could not load saved tasks:", error);
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.error("Could not save tasks:", error);
      formHint.textContent = "Storage is unavailable. Your changes may not persist.";
      return false;
    }
  }

  function createId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function getVisibleTasks() {
    if (currentFilter === "active") return tasks.filter(task => !task.completed);
    if (currentFilter === "completed") return tasks.filter(task => task.completed);
    return tasks;
  }

  function updateSummary() {
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;
    totalCount.textContent = tasks.length;
    activeCount.textContent = active;
    completedCount.textContent = completed;
    taskCount.textContent = `${active} ${active === 1 ? "task" : "tasks"} left`;
    clearCompletedButton.disabled = completed === 0;
    clearCompletedButton.style.opacity = completed === 0 ? ".45" : "1";
  }

  function renderTasks() {
    taskList.replaceChildren();
    const visibleTasks = getVisibleTasks();

    visibleTasks.forEach(task => {
      const item = document.createElement("li");
      item.className = `task-item${task.completed ? " completed" : ""}`;
      item.dataset.id = task.id;

      const completeButton = document.createElement("button");
      completeButton.type = "button";
      completeButton.className = "complete-btn";
      completeButton.dataset.action = "toggle";
      completeButton.setAttribute("aria-label", task.completed ? "Mark task active" : "Mark task completed");
      completeButton.setAttribute("aria-pressed", String(task.completed));

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "action-btn";
      editButton.dataset.action = "edit";
      editButton.setAttribute("aria-label", "Edit task");
      editButton.title = "Edit";
      editButton.textContent = "✎";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "action-btn delete";
      deleteButton.dataset.action = "delete";
      deleteButton.setAttribute("aria-label", "Delete task");
      deleteButton.title = "Delete";
      deleteButton.textContent = "×";

      actions.append(editButton, deleteButton);
      item.append(completeButton, text, actions);
      taskList.append(item);
    });

    const hasVisibleTasks = visibleTasks.length > 0;
    emptyState.hidden = hasVisibleTasks;
    if (!hasVisibleTasks) {
      const messages = {
        all: ["A fresh start", "Add your first task above and make today count."],
        active: ["All caught up", "There are no active tasks right now."],
        completed: ["Nothing completed yet", "Completed tasks will appear here."]
      };
      emptyTitle.textContent = messages[currentFilter][0];
      emptyDescription.textContent = messages[currentFilter][1];
    }

    updateSummary();
  }

  function resetForm() {
    editingId = null;
    input.value = "";
    submitButton.textContent = "＋ Add task";
    formHint.textContent = "Press Enter to add a task.";
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim();

    if (!text) {
      formHint.textContent = "Please enter a task before submitting.";
      input.focus();
      return;
    }

    if (editingId) {
      const task = tasks.find(item => item.id === editingId);
      if (task) task.text = text;
    } else {
      tasks.unshift({
        id: createId(),
        text,
        completed: false,
        createdAt: new Date().toISOString()
      });
    }

    saveTasks();
    resetForm();
    renderTasks();
    input.focus();
  });

  // One delegated listener handles actions for all dynamically created task rows.
  taskList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const item = button.closest(".task-item");
    if (!item) return;

    const task = tasks.find(entry => entry.id === item.dataset.id);
    if (!task) return;

    const action = button.dataset.action;

    if (action === "toggle") {
      task.completed = !task.completed;
    } else if (action === "delete") {
      tasks = tasks.filter(entry => entry.id !== task.id);
      if (editingId === task.id) resetForm();
    } else if (action === "edit") {
      editingId = task.id;
      input.value = task.text;
      submitButton.textContent = "Save changes";
      formHint.textContent = "Editing task — update the text and save.";
      input.focus();
      input.select();
      return;
    }

    saveTasks();
    renderTasks();
  });

  filterButtons.addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;

    currentFilter = button.dataset.filter;
    filterButtons.querySelectorAll("button[data-filter]").forEach(filterButton => {
      const selected = filterButton === button;
      filterButton.classList.toggle("active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    renderTasks();
  });

  clearCompletedButton.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    if (editingId && !tasks.some(task => task.id === editingId)) resetForm();
    saveTasks();
    renderTasks();
  });

  renderTasks();
})();
