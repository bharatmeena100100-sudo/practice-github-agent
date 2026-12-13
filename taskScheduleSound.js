(function () {
  const STORAGE_KEY = "mini_tasks_v1";
  const SCHEDULE_KEY = "mini_task_schedule_v1";
  let isApplying = false;
  let observer = null;
  let audioCtx = null;
  let completedSnapshot = new Map();

  function loadTasks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function loadSchedule() {
    try {
      return JSON.parse(localStorage.getItem(SCHEDULE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveSchedule(schedule) {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedule));
  }

  function isSoundAllowed() {
    if (
      window.__miniTaskSettings &&
      typeof window.__miniTaskSettings.soundEnabled === "boolean"
    ) {
      return window.__miniTaskSettings.soundEnabled;
    }
    try {
      const s = JSON.parse(localStorage.getItem("mini_task_settings_v1") || "{}");
      if (typeof s.soundEnabled === "boolean") return s.soundEnabled;
    } catch {}
    return true;
  }

  // Web Audio API से अचीवमेंट साउंड बजाना (forcePlay=true होने पर Test Sound बटन के लिए भी बजेगा)
  function playAchievementSound(forcePlay = false) {
    if (!forcePlay && !isSoundAllowed()) return;

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;

      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(523.25, now);
      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.19);

      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(783.99, now + 0.12);
      gain2.gain.setValueAtTime(0.001, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.2, now + 0.14);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.39);
    } catch {}
  }

  window.__playTaskAchievementSound = playAchievementSound;

  function syncSnapshot() {
    const tasks = loadTasks();
    const next = new Map();
    tasks.forEach((t, idx) => {
      const k = t && t.id != null ? String(t.id) : `idx_${idx}`;
      next.set(k, Boolean(t && t.completed));
    });
    completedSnapshot = next;
  }

  function detectNewlyCompletedAndPlay() {
    const tasks = loadTasks();
    let newlyCompleted = false;
    const next = new Map();

    tasks.forEach((t, idx) => {
      const k = t && t.id != null ? String(t.id) : `idx_${idx}`;
      const nowDone = Boolean(t && t.completed);
      next.set(k, nowDone);

      const wasDone = completedSnapshot.has(k) ? completedSnapshot.get(k) : false;
      if (!wasDone && nowDone) {
        newlyCompleted = true;
      }
    });

    completedSnapshot = next;
    if (newlyCompleted) {
      playAchievementSound(false);
    }
  }

  // टास्क लिस्ट में स्टेटस बटन क्लिक होते ही तुरंत AudioContext तैयार करें और बदलाव जाँचें
  function attachDirectClickListener() {
    const taskList = document.getElementById("taskList");
    if (!taskList || taskList.dataset.soundClickBound === "1") return;
    taskList.dataset.soundClickBound = "1";

    taskList.addEventListener("click", () => {
      try {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          if (!audioCtx) audioCtx = new AudioContextClass();
          if (audioCtx.state === "suspended") audioCtx.resume();
        }
      } catch {}

      setTimeout(() => {
        detectNewlyCompletedAndPlay();
      }, 20);
    });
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

  function formatBadgeText(day, time) {
    const parts = [];
    if (day) parts.push(day);
    if (time) parts.push(time);
    return parts.length > 0 ? `🕒 ${parts.join(" • ")}` : "";
  }

  function enhanceScheduleControls() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    const tasks = loadTasks();
    const schedule = loadSchedule();
    const items = Array.from(taskList.querySelectorAll("li.task-item"));

    items.forEach((li, index) => {
      const textEl = findTaskTextElement(li);
      const currentText = textEl ? textEl.textContent.trim() : "";
      const matchedTask =
        tasks.find((t) => t.text === currentText) || tasks[index] || null;
      const taskKey =
        matchedTask && matchedTask.id != null
          ? String(matchedTask.id)
          : `idx_${index}`;

      if (!schedule[taskKey]) {
        schedule[taskKey] = { day: "", time: "" };
      }

      const dayVal = schedule[taskKey].day || "";
      const timeVal = schedule[taskKey].time || "";

      let badge = li.querySelector("[data-schedule-badge='1']");
      if (!badge) {
        badge = document.createElement("span");
        badge.dataset.scheduleBadge = "1";
        badge.dataset.extrasKeep = "1";
        badge.style.fontSize = "11px";
        badge.style.padding = "2px 6px";
        badge.style.borderRadius = "999px";
        badge.style.backgroundColor = "#f0fdfa";
        badge.style.color = "#0f766e";
        badge.style.border = "1px solid #99f6e4";
        badge.style.marginLeft = "6px";
        badge.style.whiteSpace = "nowrap";
        badge.style.setProperty("text-decoration", "none", "important");
      }

      const formatted = formatBadgeText(dayVal, timeVal);
      if (formatted) {
        badge.textContent = formatted;
        badge.style.display = "inline-block";
      } else {
        badge.textContent = "";
        badge.style.display = "none";
      }
      badge.style.setProperty("text-decoration", "none", "important");

      const leftDiv = li.querySelector(".task-left");
      if (leftDiv && !leftDiv.contains(badge)) {
        leftDiv.appendChild(badge);
      }

      let schedWrap = li.querySelector("[data-schedule-controls='1']");
      if (!schedWrap) {
        schedWrap = document.createElement("span");
        schedWrap.dataset.scheduleControls = "1";
        schedWrap.dataset.extrasKeep = "1";
        schedWrap.style.display = "inline-flex";
        schedWrap.style.alignItems = "center";
        schedWrap.style.gap = "4px";
        schedWrap.style.marginLeft = "6px";
        schedWrap.style.flexShrink = "0";
        schedWrap.style.setProperty("text-decoration", "none", "important");

        const daySelect = document.createElement("select");
        daySelect.dataset.extrasKeep = "1";
        daySelect.title = "दिन चुनें / Select Day";
        daySelect.style.padding = "3px 5px";
        daySelect.style.borderRadius = "4px";
        daySelect.style.border = "1px solid #cbd5e1";
        daySelect.style.fontSize = "11px";
        daySelect.style.backgroundColor = "#ffffff";
        daySelect.style.color = "#0f172a";
        daySelect.style.cursor = "pointer";
        daySelect.style.setProperty("text-decoration", "none", "important");

        const days = [
          { value: "", label: "Day" },
          { value: "Sun", label: "Sun" },
          { value: "Mon", label: "Mon" },
          { value: "Tue", label: "Tue" },
          { value: "Wed", label: "Wed" },
          { value: "Thu", label: "Thu" },
          { value: "Fri", label: "Fri" },
          { value: "Sat", label: "Sat" },
        ];

        days.forEach((d) => {
          const opt = document.createElement("option");
          opt.value = d.value;
          opt.textContent = d.label;
          if (dayVal === d.value) opt.selected = true;
          daySelect.appendChild(opt);
        });

        const timeInput = document.createElement("input");
        timeInput.type = "time";
        timeInput.dataset.extrasKeep = "1";
        timeInput.title = "समय चुनें / Select Time";
        timeInput.value = timeVal;
        timeInput.style.padding = "2px 4px";
        timeInput.style.borderRadius = "4px";
        timeInput.style.border = "1px solid #cbd5e1";
        timeInput.style.fontSize = "11px";
        timeInput.style.backgroundColor = "#ffffff";
        timeInput.style.color = "#0f172a";
        timeInput.style.setProperty("text-decoration", "none", "important");

        const syncValues = () => {
          const updated = loadSchedule();
          updated[taskKey] = {
            day: daySelect.value,
            time: timeInput.value,
          };
          saveSchedule(updated);

          const textNow = formatBadgeText(daySelect.value, timeInput.value);
          if (textNow) {
            badge.textContent = textNow;
            badge.style.display = "inline-block";
          } else {
            badge.textContent = "";
            badge.style.display = "none";
          }
          badge.style.setProperty("text-decoration", "none", "important");
        };

        daySelect.addEventListener("change", syncValues);
        timeInput.addEventListener("change", syncValues);

        schedWrap.appendChild(daySelect);
        schedWrap.appendChild(timeInput);

        const actionsDiv = li.querySelector(".task-actions");
        if (actionsDiv) {
          actionsDiv.appendChild(schedWrap);
        } else {
          li.appendChild(schedWrap);
        }
      }

      schedWrap.querySelectorAll("*").forEach((el) => {
        el.style.setProperty("text-decoration", "none", "important");
      });
    });

    saveSchedule(schedule);
  }

  function runScheduleAndSound() {
    if (isApplying) return;
    isApplying = true;
    try {
      if (observer) observer.disconnect();
      attachDirectClickListener();
      detectNewlyCompletedAndPlay();
      enhanceScheduleControls();
    } finally {
      isApplying = false;
      startObserver();
    }
  }

  function startObserver() {
    if (!observer) {
      observer = new MutationObserver(() => {
        clearTimeout(window.__taskScheduleSoundTimer);
        window.__taskScheduleSoundTimer = setTimeout(runScheduleAndSound, 25);
      });
    }
    const target = document.getElementById("taskList") || document.body;
    if (target) {
      observer.observe(target, { childList: true, subtree: true });
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    syncSnapshot();
    attachDirectClickListener();
    enhanceScheduleControls();
    startObserver();
  });
})();
