(function () {
  const SETTINGS_KEY = "mini_task_settings_v1";
  let isApplying = false;
  let observer = null;

  const DEFAULT_SETTINGS = {
    theme: "sky-teal",
    soundEnabled: true,
    showScheduleBadge: true,
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      return {
        theme: saved.theme === "dark" ? "dark" : "sky-teal",
        soundEnabled:
          typeof saved.soundEnabled === "boolean" ? saved.soundEnabled : true,
        showScheduleBadge:
          typeof saved.showScheduleBadge === "boolean"
            ? saved.showScheduleBadge
            : true,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.__miniTaskSettings = settings;
  }

  function applyThemeAndPreferences(settings) {
    const isDark = settings.theme === "dark";
    document.body.dataset.taskTheme = settings.theme;

    document.body.style.backgroundColor = isDark ? "#0f172a" : "#f0fdfa";
    document.body.style.color = isDark ? "#f1f5f9" : "#134e4a";

    const container = document.querySelector(".container");
    if (container) {
      container.style.backgroundColor = isDark ? "#1e293b" : "#ffffff";
      container.style.color = isDark ? "#f1f5f9" : "#134e4a";
      container.style.borderColor = isDark ? "#334155" : "#99f6e4";
      container.style.boxShadow = isDark
        ? "0 8px 24px rgba(0, 0, 0, 0.45)"
        : "0 6px 20px rgba(13, 148, 136, 0.12)";
    }

    const heading = document.querySelector("h1");
    if (heading) {
      heading.style.color = isDark ? "#5eead4" : "#0f766e";
    }

    const input = document.getElementById("taskInput");
    if (input) {
      input.style.backgroundColor = isDark ? "#0f172a" : "#ffffff";
      input.style.color = isDark ? "#f8fafc" : "#0f172a";
      input.style.borderColor = isDark ? "#475569" : "#5eead4";
    }

    const extrasBar = document.getElementById("taskExtrasBar");
    if (extrasBar) {
      extrasBar.style.backgroundColor = isDark ? "#0f172a" : "#f0fdfa";
      extrasBar.style.borderColor = isDark ? "#334155" : "#99f6e4";
    }
    const counterEl = document.getElementById("taskExtrasCounter");
    if (counterEl) {
      counterEl.style.color = isDark ? "#e2e8f0" : "#115e59";
    }
    const clearBtn = document.getElementById("clearCompletedBtn");
    if (clearBtn) {
      clearBtn.style.backgroundColor = isDark ? "#1e293b" : "#ffffff";
      clearBtn.style.color = isDark ? "#f1f5f9" : "#0f766e";
      clearBtn.style.borderColor = isDark ? "#475569" : "#5eead4";
    }

    document.querySelectorAll("#taskList li.task-item").forEach((li) => {
      li.style.backgroundColor = isDark ? "#1e293b" : "#ffffff";
      li.style.color = isDark ? "#f1f5f9" : "#134e4a";
      li.style.borderBottomColor = isDark ? "#334155" : "#ccfbf1";

      const badge = li.querySelector("[data-schedule-badge='1']");
      if (badge) {
        if (!settings.showScheduleBadge) {
          badge.style.display = "none";
        } else if (badge.textContent && badge.textContent.trim()) {
          badge.style.display = "inline-block";
        }
        badge.style.backgroundColor = isDark ? "#134e4a" : "#f0fdfa";
        badge.style.color = isDark ? "#99f6e4" : "#0f766e";
        badge.style.borderColor = isDark ? "#14b8a6" : "#5eead4";
      }

      const editBtn = li.querySelector("[data-extras-controls='1'] button");
      if (editBtn) {
        editBtn.style.backgroundColor = isDark ? "#0f172a" : "#ffffff";
        editBtn.style.color = isDark ? "#e2e8f0" : "#0f766e";
        editBtn.style.borderColor = isDark ? "#475569" : "#5eead4";
      }
    });

    const drawer = document.getElementById("sideMenuDrawer");
    if (drawer) {
      drawer.style.backgroundColor = isDark ? "#1e293b" : "#ffffff";
      drawer.style.color = isDark ? "#f1f5f9" : "#134e4a";
      drawer.style.borderRightColor = isDark ? "#334155" : "#99f6e4";
    }
  }

  function ensureSideMenuAndSettings() {
    const container = document.querySelector(".container");
    if (!container) return;

    const settings = loadSettings();
    window.__miniTaskSettings = settings;

    // .container के ठीक ऊपर टॉप बार में Menu बटन
    let topBar = document.getElementById("topMenuBar");
    if (!topBar) {
      topBar = document.createElement("div");
      topBar.id = "topMenuBar";
      topBar.dataset.extrasKeep = "1";
      topBar.style.display = "flex";
      topBar.style.alignItems = "center";
      topBar.style.justifyContent = "space-between";
      topBar.style.marginBottom = "10px";

      const toggleBtn = document.createElement("button");
      toggleBtn.id = "sideMenuToggleBtn";
      toggleBtn.type = "button";
      toggleBtn.dataset.extrasKeep = "1";
      toggleBtn.textContent = "☰ Menu";
      toggleBtn.style.padding = "7px 12px";
      toggleBtn.style.borderRadius = "7px";
      toggleBtn.style.fontSize = "13px";
      toggleBtn.style.fontWeight = "600";

      const modeTag = document.createElement("span");
      modeTag.id = "activeThemeBadge";
      modeTag.dataset.extrasKeep = "1";
      modeTag.style.fontSize = "12px";
      modeTag.style.opacity = "0.8";
      modeTag.textContent =
        settings.theme === "dark" ? "Dark Mode" : "Sky Teal Light";

      topBar.appendChild(toggleBtn);
      topBar.appendChild(modeTag);
      container.insertBefore(topBar, container.firstChild);
    }

    if (document.getElementById("sideMenuDrawer")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "sideMenuBackdrop";
    backdrop.dataset.extrasKeep = "1";
    backdrop.style.position = "fixed";
    backdrop.style.inset = "0";
    backdrop.style.backgroundColor = "rgba(15, 23, 42, 0.45)";
    backdrop.style.zIndex = "1002";
    backdrop.style.display = "none";

    const drawer = document.createElement("aside");
    drawer.id = "sideMenuDrawer";
    drawer.dataset.extrasKeep = "1";
    drawer.style.position = "fixed";
    drawer.style.top = "0";
    drawer.style.left = "0";
    drawer.style.width = "290px";
    drawer.style.maxWidth = "85vw";
    drawer.style.height = "100vh";
    drawer.style.zIndex = "1003";
    drawer.style.padding = "18px 16px";
    drawer.style.boxSizing = "border-box";
    drawer.style.overflowY = "auto";
    drawer.style.borderRight = "1px solid #99f6e4";
    drawer.style.boxShadow = "6px 0 24px rgba(0, 0, 0, 0.18)";
    drawer.style.transform = "translateX(-100%)";
    drawer.style.transition = "transform 0.22s ease";

    const headerRow = document.createElement("div");
    headerRow.style.display = "flex";
    headerRow.style.justifyContent = "space-between";
    headerRow.style.alignItems = "center";
    headerRow.style.marginBottom = "16px";
    headerRow.style.paddingBottom = "10px";
    headerRow.style.borderBottom = "1px solid #cbd5e1";

    const titleEl = document.createElement("div");
    titleEl.textContent = "Menu & Settings";
    titleEl.style.fontSize = "16px";
    titleEl.style.fontWeight = "700";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.padding = "4px 9px";
    closeBtn.style.fontSize = "13px";
    closeBtn.style.borderRadius = "6px";

    headerRow.appendChild(titleEl);
    headerRow.appendChild(closeBtn);

    const settingsBox = document.createElement("div");
    settingsBox.style.display = "flex";
    settingsBox.style.flexDirection = "column";
    settingsBox.style.gap = "14px";

    const settingsHeading = document.createElement("div");
    settingsHeading.textContent = "⚙️ Settings";
    settingsHeading.style.fontSize = "13px";
    settingsHeading.style.fontWeight = "700";
    settingsHeading.style.textTransform = "uppercase";

    const themeGroup = document.createElement("div");
    themeGroup.style.display = "flex";
    themeGroup.style.flexDirection = "column";
    themeGroup.style.gap = "6px";

    const themeLabel = document.createElement("label");
    themeLabel.textContent = "🎨 Theme / थीम";
    themeLabel.style.fontSize = "13px";
    themeLabel.style.fontWeight = "600";

    const themeSelect = document.createElement("select");
    themeSelect.id = "menuThemeSelect";
    themeSelect.style.padding = "7px 8px";
    themeSelect.style.borderRadius = "6px";
    themeSelect.style.border = "1px solid #5eead4";
    themeSelect.style.fontSize = "13px";
    themeSelect.style.cursor = "pointer";

    const optSkyTeal = document.createElement("option");
    optSkyTeal.value = "sky-teal";
    optSkyTeal.textContent = "Sky Teal Light Mode";

    const optDark = document.createElement("option");
    optDark.value = "dark";
    optDark.textContent = "Dark Mode";

    themeSelect.appendChild(optSkyTeal);
    themeSelect.appendChild(optDark);
    themeSelect.value = settings.theme;

    themeGroup.appendChild(themeLabel);
    themeGroup.appendChild(themeSelect);

    const soundRow = document.createElement("label");
    soundRow.style.display = "flex";
    soundRow.style.alignItems = "center";
    soundRow.style.justifyContent = "space-between";
    soundRow.style.fontSize = "13px";
    soundRow.style.cursor = "pointer";

    const soundText = document.createElement("span");
    soundText.textContent = "🔊 Completion Sound";

    const soundCheckbox = document.createElement("input");
    soundCheckbox.type = "checkbox";
    soundCheckbox.id = "menuSoundToggle";
    soundCheckbox.checked = settings.soundEnabled;

    soundRow.appendChild(soundText);
    soundRow.appendChild(soundCheckbox);

    const testSoundBtn = document.createElement("button");
    testSoundBtn.type = "button";
    testSoundBtn.textContent = "🔔 Test Sound";
    testSoundBtn.style.padding = "6px 10px";
    testSoundBtn.style.fontSize = "12px";
    testSoundBtn.style.borderRadius = "6px";
    testSoundBtn.addEventListener("click", () => {
      if (typeof window.__playTaskAchievementSound === "function") {
        window.__playTaskAchievementSound(true);
      }
    });

    const badgeRow = document.createElement("label");
    badgeRow.style.display = "flex";
    badgeRow.style.alignItems = "center";
    badgeRow.style.justifyContent = "space-between";
    badgeRow.style.fontSize = "13px";
    badgeRow.style.cursor = "pointer";

    const badgeText = document.createElement("span");
    badgeText.textContent = "🕒 Show Day & Time Badge";

    const badgeCheckbox = document.createElement("input");
    badgeCheckbox.type = "checkbox";
    badgeCheckbox.id = "menuBadgeToggle";
    badgeCheckbox.checked = settings.showScheduleBadge;

    badgeRow.appendChild(badgeText);
    badgeRow.appendChild(badgeCheckbox);

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.textContent = "Reset Settings";
    resetBtn.style.marginTop = "6px";
    resetBtn.style.padding = "7px 10px";
    resetBtn.style.fontSize = "12px";
    resetBtn.style.borderRadius = "6px";

    function syncFromControls() {
      const current = {
        theme: themeSelect.value === "dark" ? "dark" : "sky-teal",
        soundEnabled: Boolean(soundCheckbox.checked),
        showScheduleBadge: Boolean(badgeCheckbox.checked),
      };
      saveSettings(current);
      const tag = document.getElementById("activeThemeBadge");
      if (tag) {
        tag.textContent =
          current.theme === "dark" ? "Dark Mode" : "Sky Teal Light";
      }
      applyThemeAndPreferences(current);
    }

    themeSelect.addEventListener("change", syncFromControls);
    soundCheckbox.addEventListener("change", syncFromControls);
    badgeCheckbox.addEventListener("change", syncFromControls);

    resetBtn.addEventListener("click", () => {
      saveSettings({ ...DEFAULT_SETTINGS });
      themeSelect.value = DEFAULT_SETTINGS.theme;
      soundCheckbox.checked = DEFAULT_SETTINGS.soundEnabled;
      badgeCheckbox.checked = DEFAULT_SETTINGS.showScheduleBadge;
      syncFromControls();
    });

    settingsBox.appendChild(settingsHeading);
    settingsBox.appendChild(themeGroup);
    settingsBox.appendChild(soundRow);
    settingsBox.appendChild(testSoundBtn);
    settingsBox.appendChild(badgeRow);
    settingsBox.appendChild(resetBtn);

    drawer.appendChild(headerRow);
    drawer.appendChild(settingsBox);

    function openMenu() {
      backdrop.style.display = "block";
      drawer.style.transform = "translateX(0)";
    }

    function closeMenu() {
      drawer.style.transform = "translateX(-100%)";
      backdrop.style.display = "none";
    }

    const toggleBtn = document.getElementById("sideMenuToggleBtn");
    if (toggleBtn) toggleBtn.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", closeMenu);

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
  }

  function runMenuAndTheme() {
    if (isApplying) return;
    isApplying = true;
    try {
      if (observer) observer.disconnect();
      ensureSideMenuAndSettings();
      const currentSettings = loadSettings();
      window.__miniTaskSettings = currentSettings;
      applyThemeAndPreferences(currentSettings);
    } finally {
      isApplying = false;
      startObserver();
    }
  }

  function startObserver() {
    if (!observer) {
      observer = new MutationObserver(() => {
        clearTimeout(window.__taskMenuSettingsTimer);
        window.__taskMenuSettingsTimer = setTimeout(runMenuAndTheme, 40);
      });
    }
    const target = document.getElementById("taskList") || document.body;
    if (target) {
      observer.observe(target, { childList: true, subtree: true });
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    runMenuAndTheme();
    startObserver();
  });
})();
