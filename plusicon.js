(function () {
  function ensurePlusIcon() {
    const addBtn = document.getElementById("addBtn");
    if (!addBtn || !addBtn.parentElement) return;

    // Add बटन को बिना डिलीट किए स्क्रीन से छिपाएँ
    addBtn.style.display = "none";

    if (document.getElementById("plusQuickAddBtn")) return;

    const plusBtn = document.createElement("button");
    plusBtn.id = "plusQuickAddBtn";
    plusBtn.type = "button";
    plusBtn.textContent = "+";
    plusBtn.title = "Add task";
    plusBtn.style.padding = "10px 14px";
    plusBtn.style.fontSize = "1.1rem";
    plusBtn.style.fontWeight = "bold";
    plusBtn.style.lineHeight = "1";
    plusBtn.style.borderRadius = "8px";
    plusBtn.style.cursor = "pointer";

    plusBtn.addEventListener("click", () => {
      addBtn.click();
    });

    addBtn.insertAdjacentElement("afterend", plusBtn);
  }

  window.addEventListener("DOMContentLoaded", ensurePlusIcon);
  setTimeout(ensurePlusIcon, 100);
})();
