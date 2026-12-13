(function () {
  const STORAGE_KEY = "mini_tasks_v1";
  const META_KEY = "mini_task_extras_v1";

  function loadTasks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function loadMeta() {
    try {
      return JSON.parse(localStorage.getItem(META_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveMeta(meta) {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  }

  function triggerAppRefresh() {
    window.dispatchEvent(new Event("storage"));
    const activeFilter = document.querySelector(".filter-btn.active");
    if (activeFilter) {
      activeFilter.click();
    }
  }

  // 1. Task Counter और Clear Completed बार बनाना
  function ensureToolbar() {
    const taskList = document.getElementById("taskList");
    if (!taskList || !taskList.parentElement) return null;

    let bar = document.getElementById("taskExtrasBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "taskExtrasBar";
      bar.style.display = "flex";
      bar.style.flexWrap = "wrap";
      bar.style.justifyContent = "space-between";
      bar.style.alignItems = "center";
      bar.style.gap = "8px";
      bar.style.margin = "10px 0";
      bar.style.padding = "8px 10px";
      bar.style.backgroundColor = "#f8fafc";
      bar.style.border = "1px solid #e2e8f0";
      bar.style.borderRadius = "6px";
      bar.style.fontSize = "13px";

      const counterSpan = document.createElement("span");
      counterSpan.id = "taskExtrasCounter";
      counterSpan.style.fontWeight = "600";

      const clearBtn = document.createElement("button");
      clearBtn.id = "clearCompletedBtn";
      clearBtn.type = "button";
      clearBtn.textContent = "Clear Completed";
      clearBtn.style.cursor = "pointer";
      clearBtn.style.padding = "4px 10px";
      clearBtn.style.borderRadius = "5px";
      clearBtn.style.border = "1px solid #cbd5e1";
      clearBtn.style.backgroundColor = "#ffffff";

      clearBtn.addEventListener("click", () => {
        const currentTasks = loadTasks();
        const remaining = currentTasks.filter((t) => !t.completed);
        if (remaining.length === currentTasks.length) return;

        const meta = loadMeta();
        currentTasks.forEach((t) => {
          if (t.completed && t.id != null) {
            delete meta[String(t.id)];
          }
        });

        saveMeta(meta);
        saveTasks(remaining);
        triggerAppRefresh();
      });

      bar.appendChild(counterSpan);
      bar.appendChild(clearBtn);
      taskList.parentElement.insertBefore(bar, taskList);
    }

    return bar;
  }

  // 2. हर टास्क पर Priority (High/Medium/Low) और Edit बटन जोड़ना
  function enhanceTaskItems() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    const tasks = loadTasks();
    const meta = loadMeta();
    const items = Array.from(taskList.children);

    let totalCount = tasks.length;
    let completedCount = tasks.filter((t) => Boolean(t.completed)).length;
    let pendingCount = totalCount - completedCount;

    const counterEl = document.getElementById("taskExtrasCounter");
    if (counterEl) {
      counterEl.textContent = `Total: ${totalCount} | Pending: ${pendingCount} | Done (✓): ${completedCount}`;
    }

    items.forEach((li, index) => {
      if (li.dataset.extrasEnhanced === "1") return;
      li.dataset.extrasEnhanced = "1";

      const taskObj = tasks[index];
      const taskId = taskObj && taskObj.id != null ? String(taskObj.id) : `idx_${index}`;
      if (!meta[taskId]) {
        meta[taskId] = "Medium";
      }

      const controlsWrap = document.createElement("span");
      controlsWrap.style.display = "inline-flex";
      controlsWrap.style.alignItems = "center";
      controlsWrap.style.gap = "6px";
      controlsWrap.style.marginLeft = "8px";

      // Priority Dropdown
      const prioritySelect = document.createElement("select");
      prioritySelect.style.padding = "3px 6px";
      prioritySelect.style.borderRadius = "4px";
      prioritySelect.style.border = "1px solid #cbd5e1";
      prioritySelect.style.fontSize = "12px";
      prioritySelect.style.cursor = "pointer";

      ["High", "Medium", "Low"].forEach((level) => {
        const opt = document.createElement("option");
        opt.value = level;
        opt.textContent = level;
        if (meta[taskId] === level) opt.selected = true;
        prioritySelect.appendChild(opt);
      });

      function applyPriorityStyle(level) {
        if (level === "High") {
          prioritySelect.style.backgroundColor = "#fee2e2";
          prioritySelect.style.color = "#b91c1c";
        } else if (level === "Low") {
          prioritySelect.style.backgroundColor = "#e0f2fe";
          prioritySelect.style.color = "#0369a1";
        } else {
          prioritySelect.style.backgroundColor = "#fef3c7";
          prioritySelect.style.color = "#92400e";
        }
      }

      applyPriorityStyle(meta[taskId]);

      prioritySelect.addEventListener("change", (e) => {
        const chosen = e.target.value;
        meta[taskId] = chosen;
        saveMeta(meta);
        applyPriorityStyle(chosen);
      });

      // Edit Button
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.style.cursor = "pointer";
      editBtn.style.padding = "3px 8px";
      editBtn.style.borderRadius = "4px";
      editBtn.style.border = "1px solid #cbd5e1";
      editBtn.style.backgroundColor = "#ffffff";
      editBtn.style.fontSize = "12px";

      editBtn.addEventListener("click", () => {
        const currentTasks = loadTasks();
        const target =
          currentTasks.find((t) => String(t.id) === taskId) || currentTasks[index];
        if (!target) return;

        const updatedText = prompt("नया टास्क नाम लिखें / Edit task:", target.text);
        if (updatedText === null) return;

        const trimmed = updatedText.trim();
        if (!trimmed) return;

        target.text = trimmed;
        saveTasks(currentTasks);
        triggerAppRefresh();
      });

      controlsWrap.appendChild(prioritySelect);
      controlsWrap.appendChild(editBtn);
      li.appendChild(controlsWrap);
    });
  }

  function runExtras() {
    ensureToolbar();
    enhanceTaskItems();
  }

  window.addEventListener("DOMContentLoaded", runExtras);

  const observer = new MutationObserver(() => {
    setTimeout(runExtras, 0);
  });

  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
