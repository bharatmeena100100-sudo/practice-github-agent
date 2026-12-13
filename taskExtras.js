(function () {
  const STORAGE_KEY = "mini_tasks_v1";
  const META_KEY = "mini_task_extras_v1";
  let isRendering = false;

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

  // 1. ऊपर फ़िल्टर बार में "✓" की जगह "Completed" करना
  function fixFilterLabels() {
    const taskList = document.getElementById("taskList");
    const container = taskList && taskList.parentElement ? taskList.parentElement : document.body;
    if (!container) return;

    container.querySelectorAll("button, a, span").forEach((el) => {
      if (el.dataset.extrasKeep === "1" || el.closest("li") || el.closest("#taskExtrasBar")) {
        return;
      }
      const txt = (el.textContent || "").trim();
      if (txt === "✓" || txt === "✓ Completed") {
        el.textContent = "Completed";
      }
    });
  }

  // 2. फालतू इनपुट बॉक्स हटाना
  function cleanStrayBoxes() {
    const taskList = document.getElementById("taskList");
    const root = taskList && taskList.parentElement ? taskList.parentElement : document.body;
    if (!root) return;

    root.querySelectorAll("input, textarea").forEach((el) => {
      if (el.closest("#taskExtrasBar")) return;
      const isMainAddInput =
        el.id && /task|todo|input|new/i.test(el.id) && !el.closest("li");
      if (!isMainAddInput && el.closest("li")) {
        el.remove();
      }
    });
  }

  // टास्क का मुख्य टेक्स्ट एलिमेंट ढूँढना
  function findTaskTextElement(li) {
    const candidates = Array.from(li.querySelectorAll("span, p, div, label"));
    for (const el of candidates) {
      if (
        el.dataset.extrasKeep === "1" ||
        el.closest("[data-extras-keep='1']") ||
        el.querySelector("button, select, input")
      ) {
        continue;
      }
      const txt = (el.textContent || "").trim();
      if (
        txt &&
        txt !== "✓" &&
        txt !== "Pending" &&
        txt !== "Completed" &&
        txt !== "Delete" &&
        txt !== "Edit" &&
        txt !== "High" &&
        txt !== "Medium" &&
        txt !== "Low"
      ) {
        return el;
      }
    }
    return null;
  }

  // टास्क के पूरा होने (Completed) की स्थिति जांचना
  function isTaskCompleted(li, taskObj) {
    if (taskObj && typeof taskObj.completed === "boolean") {
      return taskObj.completed;
    }
    if (li.classList.contains("completed") || li.dataset.completed === "true") {
      return true;
    }
    const textEl = findTaskTextElement(li);
    if (textEl && getComputedStyle(textEl).textDecorationLine.includes("line-through")) {
      return true;
    }
    return false;
  }

  // Completed टास्क पर बीच की लाइन (line-through) और "✓" बनाए रखना
  function applyCompletedVisual(li, completed) {
    const textEl = findTaskTextElement(li);
    if (textEl) {
      textEl.style.textDecoration = completed ? "line-through" : "none";
    }
    if (completed) {
      li.classList.add("completed");
      li.dataset.completed = "true";
    } else {
      li.classList.remove("completed");
      li.dataset.completed = "false";
    }

    // टास्क के अंदर वाले completion बटन/बैज पर "✓" दिखाएँ
    li.querySelectorAll("button, span").forEach((el) => {
      if (el.dataset.extrasKeep === "1" || el.closest("[data-extras-keep='1']")) return;
      const t = (el.textContent || "").trim();
      if (completed && (t === "Pending" || t === "Completed" || t === "✓")) {
        el.textContent = "✓";
      } else if (!completed && t === "✓") {
        el.textContent = "Pending";
      }
    });
  }

  // काउंटर और Clear Completed बार बनाना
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
      bar.style.textDecoration = "none";

      const counterSpan = document.createElement("span");
      counterSpan.id = "taskExtrasCounter";
      counterSpan.dataset.extrasKeep = "1";
      counterSpan.style.fontWeight = "600";
      counterSpan.style.textDecoration = "none";

      const clearBtn = document.createElement("button");
      clearBtn.id = "clearCompletedBtn";
      clearBtn.type = "button";
      clearBtn.dataset.extrasKeep = "1";
      clearBtn.textContent = "Clear Completed";
      clearBtn.style.cursor = "pointer";
      clearBtn.style.padding = "4px 10px";
      clearBtn.style.borderRadius = "5px";
      clearBtn.style.border = "1px solid #cbd5e1";
      clearBtn.style.backgroundColor = "#ffffff";
      clearBtn.style.textDecoration = "none";

      clearBtn.addEventListener("click", () => {
        const currentTasks = loadTasks();
        const remaining = currentTasks.filter((t) => !t.completed);
        const meta = loadMeta();

        currentTasks.forEach((t) => {
          if (t.completed && t.id != null) {
            delete meta[String(t.id)];
          }
        });
        saveMeta(meta);
        saveTasks(remaining);

        const taskListEl = document.getElementById("taskList");
        if (taskListEl) {
          Array.from(taskListEl.children).forEach((li) => {
            const hasCheck =
              li.textContent.includes("✓") ||
              li.classList.contains("completed") ||
              li.dataset.completed === "true";
            if (hasCheck) {
              li.remove();
            }
          });
        }

        runExtras();
      });

      bar.appendChild(counterSpan);
      bar.appendChild(clearBtn);
      taskList.parentElement.insertBefore(bar, taskList);
    }
  }

  // काउंटर अपडेट करना
  function updateCounter() {
    const counterEl = document.getElementById("taskExtrasCounter");
    const taskList = document.getElementById("taskList");
    if (!counterEl || !taskList) return;

    const tasks = loadTasks();
    const items = Array.from(taskList.children);

    const total = tasks.length > 0 ? tasks.length : items.length;
    const completed =
      tasks.length > 0
        ? tasks.filter((t) => Boolean(t.completed)).length
        : items.filter(
            (li) =>
              li.classList.contains("completed") ||
              li.dataset.completed === "true" ||
              li.textContent.includes("✓")
          ).length;
    const pending = Math.max(0, total - completed);

    counterEl.textContent = `Total: ${total} | Pending: ${pending} | Completed: ${completed}`;
  }

  // हर टास्क पर Priority और Edit जोड़ना
  function enhanceTaskItems() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    const tasks = loadTasks();
    const meta = loadMeta();
    const items = Array.from(taskList.children);

    items.forEach((li, index) => {
      const taskObj = tasks[index];
      const completed = isTaskCompleted(li, taskObj);
      applyCompletedVisual(li, completed);

      let controlsWrap = li.querySelector("[data-extras-controls='1']");
      const taskId =
        taskObj && taskObj.id != null ? String(taskObj.id) : `idx_${index}`;
      if (!meta[taskId]) {
        meta[taskId] = "Medium";
      }

      if (!controlsWrap) {
        controlsWrap = document.createElement("span");
        controlsWrap.dataset.extrasKeep = "1";
        controlsWrap.dataset.extrasControls = "1";
        controlsWrap.style.display = "inline-flex";
        controlsWrap.style.alignItems = "center";
        controlsWrap.style.gap = "6px";
        controlsWrap.style.marginLeft = "8px";
        controlsWrap.style.textDecoration = "none";

        const prioritySelect = document.createElement("select");
        prioritySelect.dataset.extrasKeep = "1";
        prioritySelect.style.padding = "3px 6px";
        prioritySelect.style.borderRadius = "4px";
        prioritySelect.style.border = "1px solid #cbd5e1";
        prioritySelect.style.fontSize = "12px";
        prioritySelect.style.cursor = "pointer";
        prioritySelect.style.textDecoration = "none";

        ["High", "Medium", "Low"].forEach((level) => {
          const opt = document.createElement("option");
          opt.value = level;
          opt.textContent = level;
          if (meta[taskId] === level) opt.selected = true;
          prioritySelect.appendChild(opt);
        });

        function applyPriorityStyle(level) {
          prioritySelect.style.textDecoration = "none";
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
        editBtn.style.textDecoration = "none";

        editBtn.addEventListener("click", () => {
          const textEl = findTaskTextElement(li);
          const currentLabel = textEl ? textEl.textContent.trim() : "";
          const wasCompleted = isTaskCompleted(li, taskObj);

          const updatedText = prompt(
            "नया टास्क नाम लिखें / Edit task:",
            currentLabel
          );
          if (updatedText === null) return;

          const trimmed = updatedText.trim();
          if (!trimmed) return;

          if (textEl) {
            textEl.textContent = trimmed;
          }

          const currentTasks = loadTasks();
          if (currentTasks.length > 0) {
            const matchedIndex = currentTasks.findIndex(
              (t) => t.text === currentLabel || (taskObj && t.id === taskObj.id)
            );
            const targetIdx = matchedIndex !== -1 ? matchedIndex : index;
            if (currentTasks[targetIdx]) {
              currentTasks[targetIdx].text = trimmed;
              if (wasCompleted) {
                currentTasks[targetIdx].completed = true;
              }
              saveTasks(currentTasks);
            }
          }

          // नाम बदलने के बाद भी Completed होने पर कट लाइन ("line-through") और "✓" कायम रखें
          applyCompletedVisual(li, wasCompleted);
          updateCounter();
        });

        controlsWrap.appendChild(prioritySelect);
        controlsWrap.appendChild(editBtn);
        li.appendChild(controlsWrap);
      }

      controlsWrap.style.textDecoration = "none";
      controlsWrap.querySelectorAll("select, button, option").forEach((node) => {
        node.style.textDecoration = "none";
      });
    });
  }

  function runExtras() {
    if (isRendering) return;
    isRendering = true;
    try {
      fixFilterLabels();
      cleanStrayBoxes();
      ensureToolbar();
      enhanceTaskItems();
      updateCounter();
    } finally {
      isRendering = false;
    }
  }

  window.addEventListener("DOMContentLoaded", runExtras);

  const observer = new MutationObserver(() => {
    clearTimeout(window.__taskExtrasTimer);
    window.__taskExtrasTimer = setTimeout(runExtras, 30);
  });

  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
