(function () {
  const STORAGE_KEY = "mini_tasks_v1";
  const META_KEY = "mini_task_extras_v1";
  let isRendering = false;
  let observer = null;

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

  function cleanStrikeFromExtras(li) {
    const controlsWrap = li.querySelector("[data-extras-controls='1']");
    if (controlsWrap) {
      controlsWrap.style.setProperty("text-decoration", "none", "important");
      controlsWrap.querySelectorAll("*").forEach((el) => {
        el.style.setProperty("text-decoration", "none", "important");
      });
    }
    li.querySelectorAll("[data-extras-keep='1']").forEach((el) => {
      el.style.setProperty("text-decoration", "none", "important");
      el.querySelectorAll("*").forEach((child) => {
        child.style.setProperty("text-decoration", "none", "important");
      });
    });
  }

  function ensureCompletedLabel() {
    const completedBtn = document.querySelector(
      '.filter-row button[data-filter="completed"], .filter-btn[data-filter="completed"]'
    );
    if (completedBtn && (completedBtn.textContent || "").trim() !== "Completed") {
      completedBtn.textContent = "Completed";
    }
  }

  function findTaskTextElement(li) {
    const leftDiv = li.querySelector(".task-left");
    if (leftDiv) {
      const spans = Array.from(leftDiv.querySelectorAll("span"));
      for (const s of spans) {
        const t = (s.textContent || "").trim();
        if (t && t !== "✓") return s;
      }
    }
    return null;
  }

  function isTaskCompleted(li, taskObj) {
    if (taskObj && typeof taskObj.completed === "boolean") {
      return taskObj.completed;
    }
    return li.classList.contains("completed");
  }

  function getCompletedListForDelete() {
    const storedTasks = loadTasks();
    const fromStorage = storedTasks.filter((t) => Boolean(t.completed));

    if (fromStorage.length > 0) {
      return { storedTasks, completedItems: fromStorage };
    }

    // यदि localStorage में completed नहीं मिला तो DOM में दिख रहे completed टास्क पकड़ें
    const domCompleted = [];
    document.querySelectorAll("#taskList li.task-item").forEach((li, idx) => {
      const isDomDone =
        li.classList.contains("completed") ||
        Boolean(li.querySelector(".task-left span[style*='line-through']"));
      if (isDomDone) {
        const textEl = findTaskTextElement(li);
        domCompleted.push({
          id: storedTasks[idx] && storedTasks[idx].id != null ? storedTasks[idx].id : null,
          text: textEl ? textEl.textContent.trim() : "",
          completed: true,
        });
      }
    });

    return { storedTasks, completedItems: domCompleted };
  }

  function handleClearCompleted() {
    const { storedTasks, completedItems } = getCompletedListForDelete();

    if (completedItems.length === 0) {
      alert("कोई Completed टास्क नहीं है। / No completed tasks to clear.");
      return;
    }

    const confirmed = window.confirm(
      `क्या आप सभी (${completedItems.length}) Completed टास्क हमेशा के लिए डिलीट करना चाहते हैं? / Delete all completed tasks permanently?`
    );
    if (!confirmed) return;

    const completedIds = new Set(
      completedItems.filter((t) => t.id != null).map((t) => String(t.id))
    );
    const completedTexts = new Set(
      completedItems.map((t) => (t.text || "").trim()).filter(Boolean)
    );

    const remainingTasks = storedTasks.filter((t) => {
      if (t.completed) return false;
      if (t.id != null && completedIds.has(String(t.id))) return false;
      if (completedTexts.has((t.text || "").trim())) return false;
      return true;
    });

    const meta = loadMeta();
    completedItems.forEach((t) => {
      if (t.id != null) {
        delete meta[String(t.id)];
      }
    });

    saveMeta(meta);
    saveTasks(remainingTasks);

    // स्क्रीन से भी तुरंत completed आइटम हटाएँ और पेज रिफ्रेश करके app.js स्टेट सिंक करें
    document.querySelectorAll("#taskList li.task-item").forEach((li) => {
      const textEl = findTaskTextElement(li);
      const txt = textEl ? textEl.textContent.trim() : "";
      if (
        li.classList.contains("completed") ||
        (txt && completedTexts.has(txt))
      ) {
        li.remove();
      }
    });

    location.reload();
  }

  function ensureToolbar() {
    const taskList = document.getElementById("taskList");
    if (!taskList || !taskList.parentElement) return;

    let bar = document.getElementById("taskExtrasBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "taskExtrasBar";
      bar.dataset.extrasKeep = "1";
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
      counterSpan.dataset.extrasKeep = "1";
      counterSpan.style.fontWeight = "600";
      counterSpan.style.color = "#1e293b";

      const clearBtn = document.createElement("button");
      clearBtn.id = "clearCompletedBtn";
      clearBtn.type = "button";
      clearBtn.dataset.extrasKeep = "1";
      clearBtn.textContent = "Clear Completed";
      clearBtn.style.cursor = "pointer";
      clearBtn.style.padding = "5px 12px";
      clearBtn.style.borderRadius = "5px";
      clearBtn.style.border = "1px solid #94a3b8";
      clearBtn.style.backgroundColor = "#ffffff";
      clearBtn.style.color = "#0f172a";
      clearBtn.style.fontSize = "12px";
      clearBtn.style.fontWeight = "500";

      clearBtn.addEventListener("click", handleClearCompleted);

      bar.appendChild(counterSpan);
      bar.appendChild(clearBtn);
      taskList.parentElement.insertBefore(bar, taskList);
    } else {
      const existingBtn = document.getElementById("clearCompletedBtn");
      if (existingBtn && !existingBtn.dataset.boundClear) {
        existingBtn.dataset.boundClear = "1";
        existingBtn.addEventListener("click", handleClearCompleted);
      }
    }
  }

  function updateCounter() {
    const counterEl = document.getElementById("taskExtrasCounter");
    const taskList = document.getElementById("taskList");
    if (!counterEl || !taskList) return;

    const tasks = loadTasks();
    const total = tasks.length;
    const completed = tasks.filter((t) => Boolean(t.completed)).length;
    const pending = Math.max(0, total - completed);

    counterEl.textContent = `Total: ${total} | Pending: ${pending} | Completed: ${completed}`;
  }

  function enhanceTaskItems() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    const tasks = loadTasks();
    const meta = loadMeta();
    const items = Array.from(taskList.querySelectorAll("li.task-item"));

    items.forEach((li, index) => {
      const textEl = findTaskTextElement(li);
      const currentText = textEl ? textEl.textContent.trim() : "";

      const matchedTask =
        tasks.find((t) => t.text === currentText) || tasks[index] || null;
      const completed = isTaskCompleted(li, matchedTask);

      if (textEl) {
        textEl.style.textDecoration = completed ? "line-through" : "none";
        textEl.style.wordBreak = "break-word";
        textEl.style.overflowWrap = "anywhere";
      }

      const taskId =
        matchedTask && matchedTask.id != null
          ? String(matchedTask.id)
          : `idx_${index}`;
      if (!meta[taskId]) {
        meta[taskId] = "Medium";
      }

      let controlsWrap = li.querySelector("[data-extras-controls='1']");
      if (!controlsWrap) {
        controlsWrap = document.createElement("span");
        controlsWrap.dataset.extrasKeep = "1";
        controlsWrap.dataset.extrasControls = "1";
        controlsWrap.style.display = "inline-flex";
        controlsWrap.style.alignItems = "center";
        controlsWrap.style.gap = "5px";
        controlsWrap.style.flexShrink = "0";
        controlsWrap.style.marginLeft = "6px";

        const prioritySelect = document.createElement("select");
        prioritySelect.dataset.extrasKeep = "1";
        prioritySelect.style.padding = "3px 6px";
        prioritySelect.style.borderRadius = "4px";
        prioritySelect.style.border = "1px solid #cbd5e1";
        prioritySelect.style.fontSize = "12px";
        prioritySelect.style.cursor = "pointer";
        prioritySelect.style.flexShrink = "0";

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
          prioritySelect.style.setProperty("text-decoration", "none", "important");
        }

        applyPriorityStyle(meta[taskId]);

        prioritySelect.addEventListener("change", (e) => {
          const chosen = e.target.value;
          meta[taskId] = chosen;
          saveMeta(meta);
          applyPriorityStyle(chosen);
          cleanStrikeFromExtras(li);
        });

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.dataset.extrasKeep = "1";
        editBtn.textContent = "Edit";
        editBtn.style.cursor = "pointer";
        editBtn.style.padding = "3px 8px";
        editBtn.style.borderRadius = "4px";
        editBtn.style.border = "1px solid #cbd5e1";
        editBtn.style.backgroundColor = "#ffffff";
        editBtn.style.color = "#1e293b";
        editBtn.style.fontSize = "12px";
        editBtn.style.flexShrink = "0";

        editBtn.addEventListener("click", () => {
          const latestTextEl = findTaskTextElement(li);
          const beforeText = latestTextEl
            ? latestTextEl.textContent.trim()
            : currentText;
          const updated = prompt("नया टास्क नाम लिखें / Edit task:", beforeText);
          if (updated === null) return;

          const trimmed = updated.trim();
          if (!trimmed) return;

          const currentTasks = loadTasks();
          const targetIdx = currentTasks.findIndex((t) =>
            matchedTask && matchedTask.id != null
              ? t.id === matchedTask.id
              : t.text === beforeText
          );

          if (targetIdx !== -1) {
            currentTasks[targetIdx].text = trimmed;
            saveTasks(currentTasks);
          }

          if (latestTextEl) {
            latestTextEl.textContent = trimmed;
          }

          runOnce();
        });

        controlsWrap.appendChild(prioritySelect);
        controlsWrap.appendChild(editBtn);

        const actionsDiv = li.querySelector(".task-actions");
        if (actionsDiv) {
          actionsDiv.appendChild(controlsWrap);
        } else {
          li.appendChild(controlsWrap);
        }
      }

      cleanStrikeFromExtras(li);
    });
  }

  function runOnce() {
    if (isRendering) return;
    isRendering = true;
    try {
      if (observer) observer.disconnect();
      ensureCompletedLabel();
      ensureToolbar();
      enhanceTaskItems();
      updateCounter();
    } finally {
      isRendering = false;
      startObserver();
    }
  }

  function startObserver() {
    if (!observer) {
      observer = new MutationObserver(() => {
        clearTimeout(window.__taskExtrasTimer);
        window.__taskExtrasTimer = setTimeout(runOnce, 30);
      });
    }
    const target =
      document.getElementById("taskList") ||
      document.querySelector(".filter-row") ||
      document.body;
    if (target) {
      observer.observe(target, { childList: true, subtree: true });
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    runOnce();
    startObserver();
  });
})();
