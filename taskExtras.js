// All और Pending के बगल वाले फ़िल्टर बटन में "✓" हटाकर "Completed" लिखना
  function fixFilterLabels() {
    const bar = document.getElementById("taskExtrasBar");
    const taskList = document.getElementById("taskList");

    const allElements = document.querySelectorAll("button, a, span, div, label");
    for (const el of allElements) {
      if (el.dataset.extrasKeep === "1") continue;
      if (bar && bar.contains(el)) continue;
      if (taskList && taskList.contains(el)) continue;

      const txt = (el.textContent || "").trim();
      if (txt === "✓" || txt === "✓ Completed" || txt === "✔") {
        // यदि इस एलिमेंट के अंदर कोई बड़ा चाइल्ड (जैसे taskList या card) नहीं है
        if (!el.querySelector("#taskList, ul, li, input")) {
          el.textContent = "Completed";
        }
      }
    }
  }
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

  // 1. All और Pending के बगल वाले फ़िल्टर बटन में "✓" हटाकर "Completed" लिखना
  function fixFilterLabels() {
    const bar = document.getElementById("taskExtrasBar");
    const taskList = document.getElementById("taskList");

    const candidates = document.querySelectorAll("button, a, span, div, label");
    for (const el of candidates) {
      if (el.dataset.extrasKeep === "1") continue;
      if (bar && bar.contains(el)) continue;
      if (taskList && taskList.contains(el)) continue;

      const raw = (el.textContent || "").trim();
      if (raw === "✓" || raw === "✓ Completed") {
        el.textContent = "Completed";
      }
    }
  }

  // टास्क के अंदर डुप्लिकेट "✓" हटाना
  function removeDuplicateCheckMarks(li) {
    let seenCheck = false;
    const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
    const toClean = [];
    let node;

    while ((node = walker.nextNode())) {
      const parentEl = node.parentElement;
      if (
        parentEl &&
        (parentEl.dataset.extrasKeep === "1" ||
          parentEl.closest("[data-extras-keep='1']") ||
          parentEl.closest("button"))
      ) {
        continue;
      }
      if (node.nodeValue && node.nodeValue.includes("✓")) {
        toClean.push(node);
      }
    }

    toClean.forEach((txtNode) => {
      if (!seenCheck) {
        seenCheck = true;
        txtNode.nodeValue = txtNode.nodeValue.replace(/✓+/g, "✓");
      } else {
        txtNode.nodeValue = txtNode.nodeValue.replace(/✓+/g, "");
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
      const txt = (el.textContent || "").replace(/✓/g, "").trim();
      if (
        txt &&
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

  function isTaskCompleted(li, taskObj) {
    if (taskObj && typeof taskObj.completed === "boolean") {
      return taskObj.completed;
    }
    if (li.classList.contains("completed") || li.dataset.completed === "true") {
      return true;
    }
    const textEl = findTaskTextElement(li);
    if (
      textEl &&
      getComputedStyle(textEl).textDecorationLine.includes("line-through")
    ) {
      return true;
    }
    return false;
  }

  function applyCompletedVisual(li, completed) {
    removeDuplicateCheckMarks(li);

    const textEl = findTaskTextElement(li);
    if (textEl) {
      textEl.style.textDecoration = completed ? "line-through" : "none";
      textEl.style.wordBreak = "break-word";
      textEl.style.overflowWrap = "anywhere";
      textEl.style.flex = "1 1 auto";
      textEl.style.minWidth = "90px";
    }

    if (completed) {
      li.classList.add("completed");
      li.dataset.completed = "true";
    } else {
      li.classList.remove("completed");
      li.dataset.completed = "false";
    }

    li.querySelectorAll("button").forEach((btn) => {
      if (
        btn.dataset.extrasKeep === "1" ||
        btn.closest("[data-extras-keep='1']")
      ) {
        return;
      }
      btn.style.flexShrink = "0";
      const t = (btn.textContent || "").trim();
      if (completed && (t === "Pending" || t === "Completed" || t === "✓")) {
        btn.textContent = "✓";
      } else if (!completed && t === "✓") {
        btn.textContent = "Pending";
      }
    });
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
      bar.style.textDecoration = "none";

      const counterSpan = document.createElement("span");
      counterSpan.id = "taskExtrasCounter";
      counterSpan.dataset.extrasKeep = "1";
      counterSpan.style.fontWeight = "600";
      counterSpan.style.color = "#1e293b";
      counterSpan.style.textDecoration = "none";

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

  function enhanceTaskItems() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    const tasks = loadTasks();
    const meta = loadMeta();
    const items = Array.from(taskList.children);

    items.forEach((li, index) => {
      li.style.display = "flex";
      li.style.flexWrap = "nowrap";
      li.style.alignItems = "center";
      li.style.gap = "6px";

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
        controlsWrap.style.gap = "5px";
        controlsWrap.style.flexShrink = "0";
        controlsWrap.style.textDecoration = "none";

        const prioritySelect = document.createElement("select");
        prioritySelect.dataset.extrasKeep = "1";
        prioritySelect.style.padding = "3px 6px";
        prioritySelect.style.borderRadius = "4px";
        prioritySelect.style.border = "1px solid #cbd5e1";
        prioritySelect.style.fontSize = "12px";
        prioritySelect.style.cursor = "pointer";
        prioritySelect.style.flexShrink = "0";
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
        editBtn.style.flexShrink = "0";
        editBtn.style.textDecoration = "none";

        editBtn.addEventListener("click", () => {
          const textEl = findTaskTextElement(li);
          const currentLabel = textEl
            ? textEl.textContent.replace(/✓/g, "").trim()
            : "";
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
      ensureToolbar();
      enhanceTaskItems();
      updateCounter();
      fixFilterLabels();
    } finally {
      isRendering = false;
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    runExtras();
    setInterval(fixFilterLabels, 250);
  });

  document.addEventListener("click", () => {
    setTimeout(runExtras, 20);
  });

  const observer = new MutationObserver(() => {
    clearTimeout(window.__taskExtrasTimer);
    window.__taskExtrasTimer = setTimeout(runExtras, 25);
  });

  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
